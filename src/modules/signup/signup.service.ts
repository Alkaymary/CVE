import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { AuditService } from '../audit/audit.service';
import { hashPassword } from '../auth/password';
import { BillingService } from '../billing/billing.service';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { SignupMailer } from './signup.mailer';
import { SignupRequestEntity } from './signup-request.entity';
import { SIGNUP_TOKEN_TTL_MS, generateSignupToken, hashSignupToken, isExpired } from './signup-token';

export interface SignupInput {
  // Personal
  firstName: string;
  lastName: string;
  birthDate: string;
  nationality: string;
  addressLine: string;
  phone: string;
  email: string;
  // Account
  username: string;
  password: string;
  // Business
  workspaceName: string;
  businessAddress?: string;
  businessWebsite?: string;
  businessPhone?: string;
  // Plan
  planCode?: string;
}

export interface SignupAccepted {
  pending: true;
  emailSent: boolean;
}

export interface SignupVerified {
  username: string;
  workspaceId: number;
  workspaceName: string;
}

export interface PendingSignupView {
  id: number;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  nationality: string | null;
  workspaceName: string;
  planCode: string;
  createdAt: Date;
  expiresAt: Date;
}

const THROTTLE_WINDOW_MS = 60 * 60 * 1000;
const THROTTLE_MAX = 5;
const PHONE_PATTERN = /^[+0-9 ()\-]{5,32}$/;
const WEBSITE_PATTERN = /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/\S*)?$/i;
const BIRTH_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Self-serve onboarding: a pending request with the personal and business
 * details, then either the emailed token or a console administrator redeems it
 * into an account, its first workspace, the owner membership and the chosen plan.
 *
 * The request row is consumed only after every step succeeded, so a failed
 * provisioning leaves a retryable request instead of a half-built tenant.
 */
@Injectable()
export class SignupService {
  // Per-process throttle. Behind multiple replicas it is approximate; the durable
  // rate limit belongs at the edge, and this stops a single-instance flood.
  private readonly attempts = new Map<string, number[]>();

  constructor(
    @InjectRepository(SignupRequestEntity) private readonly requests: Repository<SignupRequestEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(MembershipEntity) private readonly memberships: Repository<MembershipEntity>,
    private readonly workspaces: WorkspacesService,
    private readonly billing: BillingService,
    private readonly mailer: SignupMailer,
    private readonly audit: AuditService,
  ) {}

  async signup(input: SignupInput, ip: string): Promise<SignupAccepted> {
    this.throttle(ip);

    const firstName = requiredText(input.firstName, 'First name', 60);
    const lastName = requiredText(input.lastName, 'Last name', 60);
    const nationality = requiredText(input.nationality, 'Nationality', 60);
    const addressLine = requiredText(input.addressLine, 'Home address', 300);
    const phone = requiredText(input.phone, 'Phone number', 32);
    if (!PHONE_PATTERN.test(phone)) throw new BadRequestException('Phone number format is invalid');
    const birthDate = requiredText(input.birthDate, 'Birth date', 10);
    if (!BIRTH_DATE_PATTERN.test(birthDate)) {
      throw new BadRequestException('Birth date must be YYYY-MM-DD');
    }
    const parsedBirth = new Date(`${birthDate}T00:00:00Z`);
    if (Number.isNaN(parsedBirth.getTime()) || parsedBirth.getTime() > Date.now()) {
      throw new BadRequestException('Birth date is invalid');
    }

    const email = requiredText(input.email, 'Email', 254).toLowerCase();
    const username = requiredText(input.username, 'Username', 32);
    const workspaceName = requiredText(input.workspaceName, 'Business name', 120);
    const businessAddress = optionalText(input.businessAddress, 300);
    const businessPhone = optionalText(input.businessPhone, 32);
    if (businessPhone && !PHONE_PATTERN.test(businessPhone)) {
      throw new BadRequestException('Business phone format is invalid');
    }
    const businessWebsite = optionalText(input.businessWebsite, 200);
    if (businessWebsite && !WEBSITE_PATTERN.test(businessWebsite)) {
      throw new BadRequestException('Website address is invalid');
    }

    const planCode = (input.planCode ?? 'free').trim() || 'free';
    const plans = await this.billing.plans();
    if (!plans.some((plan) => plan.code === planCode)) {
      throw new BadRequestException(`Unknown plan: ${planCode}`);
    }

    const taken = await this.users.findOne({ where: { username, realm: 'app' }, select: { id: true } });
    if (taken) throw new ConflictException('That username is already in use');

    const pending = await this.requests.findOne({
      where: { email, consumedAt: IsNull() },
      select: { id: true },
    });
    if (pending) throw new ConflictException('A verification is already pending for that email');

    const token = generateSignupToken();
    await this.requests.save(
      this.requests.create({
        username,
        email,
        passwordHash: hashPassword(input.password),
        displayName: `${firstName} ${lastName}`.trim(),
        firstName,
        lastName,
        birthDate,
        nationality,
        addressLine,
        phone,
        workspaceName,
        businessAddress,
        businessWebsite,
        businessPhone,
        planCode,
        tokenHash: hashSignupToken(token),
        expiresAt: new Date(Date.now() + SIGNUP_TOKEN_TTL_MS),
        consumedAt: null,
      }),
    );

    const emailSent = await this.mailer.sendVerification(email, token);
    return { pending: true, emailSent };
  }

  async verify(token: string): Promise<SignupVerified> {
    if (!token || token.length < 32) {
      throw new BadRequestException('A valid verification token is required');
    }
    const row = await this.requests.findOne({ where: { tokenHash: hashSignupToken(token) } });
    if (!row) throw new BadRequestException('This verification token is invalid or has expired');
    return this.activate(row);
  }

  /** Console view of the requests still waiting for a decision. */
  async pending(): Promise<PendingSignupView[]> {
    const rows = await this.requests.find({ where: { consumedAt: IsNull() }, order: { createdAt: 'ASC' } });
    return rows.map((row) => ({
      id: row.id,
      username: row.username,
      email: row.email,
      firstName: row.firstName ?? null,
      lastName: row.lastName ?? null,
      phone: row.phone ?? null,
      nationality: row.nationality ?? null,
      workspaceName: row.workspaceName,
      planCode: row.planCode || 'free',
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
    }));
  }

  /**
   * A console administrator redeems a pending request without the emailed token.
   * Needed when SMTP is not configured, and the only way an operator can unblock
   * a legitimate signup.
   */
  async approve(id: number, actor: { id: number; username: string }): Promise<SignupVerified> {
    const row = await this.requests.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Signup request ${id} not found`);
    const result = await this.activate(row);
    await this.audit.record({
      workspaceId: result.workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'signup.approved',
      targetType: 'signup',
      targetId: id,
      metadata: { username: row.username, workspaceId: result.workspaceId },
    });
    return result;
  }

  /** Drops a pending request. Nothing was provisioned, so there is nothing to undo. */
  async reject(id: number, actor: { id: number; username: string }): Promise<{ rejected: true }> {
    const row = await this.requests.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Signup request ${id} not found`);
    await this.requests.delete({ id });
    await this.audit.record({
      workspaceId: null,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'signup.rejected',
      targetType: 'signup',
      targetId: id,
      metadata: { username: row.username, workspaceName: row.workspaceName },
    });
    return { rejected: true };
  }

  private async activate(row: SignupRequestEntity): Promise<SignupVerified> {
    if (row.consumedAt) throw new ConflictException('This signup request was already processed');
    if (isExpired(row.expiresAt)) {
      throw new BadRequestException('This verification token is invalid or has expired');
    }
    const taken = await this.users.findOne({
      where: { username: row.username, realm: 'app' },
      select: { id: true },
    });
    if (taken) throw new ConflictException('That username is already in use');

    // Provision first: a workspace with a schema is the one step that can fail for
    // external reasons, and it must not leave an account without a tenant.
    const workspace = await this.workspaces.create(row.workspaceName);
    await this.workspaces.provision(workspace.id);
    await this.workspaces.setBusiness(workspace.id, {
      address: row.businessAddress ?? null,
      website: row.businessWebsite ?? null,
      phone: row.businessPhone ?? null,
    });

    const user = await this.users.save(
      this.users.create({
        username: row.username,
        email: row.email,
        passwordHash: row.passwordHash,
        displayName: row.displayName || [row.firstName, row.lastName].filter(Boolean).join(' '),
        firstName: row.firstName ?? null,
        lastName: row.lastName ?? null,
        birthDate: row.birthDate ?? null,
        nationality: row.nationality ?? null,
        addressLine: row.addressLine ?? null,
        phone: row.phone ?? null,
        role: 'member',
        realm: 'app',
        isActive: true,
      }),
    );

    await this.memberships.save(
      this.memberships.create({
        userId: user.id,
        workspaceId: workspace.id,
        role: 'manager',
        permissions: [],
        scopeAll: true,
        expiresAt: null,
        isActive: true,
      }),
    );

    const planCode = row.planCode || 'free';
    const plan = (await this.billing.plans()).find((item) => item.code === planCode);
    await this.billing.assign(workspace.id, plan ? plan.code : 'free', {
      id: user.id,
      username: user.username,
    });

    row.consumedAt = new Date();
    await this.requests.save(row);

    return { username: user.username, workspaceId: workspace.id, workspaceName: workspace.name };
  }

  private throttle(ip: string): void {
    const now = Date.now();
    const recent = (this.attempts.get(ip) ?? []).filter((at) => now - at < THROTTLE_WINDOW_MS);
    if (recent.length >= THROTTLE_MAX) {
      throw new HttpException('Too many signup attempts; try again later', HttpStatus.TOO_MANY_REQUESTS);
    }
    recent.push(now);
    this.attempts.set(ip, recent);
  }
}

function requiredText(value: unknown, label: string, max: number): string {
  const text = String(value ?? '').trim();
  if (!text) throw new BadRequestException(`${label} is required`);
  if (text.length > max) throw new BadRequestException(`${label} is too long (max ${max})`);
  return text;
}

function optionalText(value: unknown, max: number): string | null {
  const text = String(value ?? '').trim();
  if (!text) return null;
  if (text.length > max) throw new BadRequestException(`A field is too long (max ${max})`);
  return text;
}

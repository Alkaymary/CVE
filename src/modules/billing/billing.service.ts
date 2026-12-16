import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UserEntity } from '../../core/entities/user.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { AuditService } from '../audit/audit.service';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { BILLING_PROVIDER, BillingProvider } from './billing.provider';
import { EntitlementViolation, Usage, evaluateEntitlements } from './entitlements';
import { InvoiceEntity } from './invoice.entity';
import { PaymentEntity } from './payment.entity';
import { PlanEntity } from './plan.entity';
import { PlanVersionEntity } from './plan-version.entity';
import {
  LIMIT_KEYS,
  LimitKey,
  PLANS,
  Plan,
  PlanCode,
  PlanLimits,
  defaultPlan,
  planByCode,
} from './plans';
import { SubscriptionStatus, WorkspaceSubscriptionEntity } from './workspace-subscription.entity';

const DAY_MS = 24 * 60 * 60 * 1000;
const PERIOD_MS = 30 * DAY_MS;
const GRACE_MS = 14 * DAY_MS;
const EMPTY_LIMITS: PlanLimits = {
  maxWorkspaces: null,
  maxAssets: null,
  maxFindings: null,
  maxMembers: null,
  maxScans: null,
  maxSmtpServers: null,
  maxEmailSends: null,
};
const LIMIT_CEILING = 1_000_000_000;

/** Allowed subscription transitions. `none` is a workspace without a row yet. */
const TRANSITIONS: Record<'none' | SubscriptionStatus, SubscriptionStatus[]> = {
  none: ['trialing', 'active'],
  trialing: ['active', 'canceled'],
  active: ['past_due', 'canceled'],
  past_due: ['active', 'canceled'],
  canceled: [],
};

export interface SubscriptionView {
  id: number | null;
  workspaceId: number;
  workspaceName: string;
  planCode: PlanCode;
  planName: string;
  status: SubscriptionStatus;
  provider: string;
  periodStart: Date | null;
  periodEnd: Date | null;
  trialEndsAt: Date | null;
  canceledAt: Date | null;
  /** False when the workspace has no row and is running on the implicit free plan. */
  assigned: boolean;
}

export interface WorkspaceUsageView {
  workspaceId: number;
  workspaceName: string;
  planCode: PlanCode;
  usage: Usage;
  limits: PlanLimits;
  allowed: boolean;
  violations: EntitlementViolation[];
}

export interface UsageReport {
  generatedAt: Date;
  totals: Usage;
  workspaces: WorkspaceUsageView[];
}

export interface SubscriberView {
  id: number;
  username: string;
  email: string | null;
  displayName: string;
  phone: string | null;
  active: boolean;
  createdAt: Date;
  workspaces: number;
  planCode: PlanCode | null;
  planName: string | null;
  status: SubscriptionStatus | null;
  monthly: number;
}

export interface SubscriberWorkspace {
  workspaceId: number;
  workspaceName: string;
  role: string;
  workspaceStatus: string;
  workspaceIsDefault: boolean;
  ownerUserId: number | null;
  ownerUsername: string | null;
  ownerDisplayName: string | null;
  eligibleOwners: Array<{ id: number; username: string; displayName: string }>;
  planCode: PlanCode;
  planName: string;
  status: SubscriptionStatus;
  periodEnd: Date | null;
  monthly: number;
  /** Business contact details captured at signup. */
  address: string | null;
  website: string | null;
  phone: string | null;
}

export interface SubscriberDetail extends SubscriberView {
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  nationality: string | null;
  addressLine: string | null;
  memberships: SubscriberWorkspace[];
}

export type UpdateSubscriberInput = Partial<Pick<
  UserEntity,
  'username' | 'displayName' | 'email' | 'phone' | 'firstName' | 'lastName' | 'birthDate' | 'nationality' | 'addressLine'
>>;

/** One row of the workspace directory: the workspace, who owns it and its plan. */
export interface WorkspaceDirectoryRow {
  id: number;
  name: string;
  status: string;
  owner: { id: number; username: string; displayName: string } | null;
  planCode: PlanCode;
  planName: string;
  subscriptionStatus: SubscriptionStatus;
  monthly: number;
  assets: number;
  members: number;
  findings: number;
  overLimit: number;
}

export interface WorkspaceMember {
  id: number;
  username: string;
  displayName: string;
  role: string;
  active: boolean;
}

/** Everything the console needs to manage one workspace in a single screen. */
export interface WorkspaceDetail extends WorkspaceDirectoryRow {
  address: string | null;
  website: string | null;
  phone: string | null;
  trialEndsAt: Date | null;
  periodEnd: Date | null;
  limits: PlanLimits;
  usage: Usage;
  violations: EntitlementViolation[];
  membersList: WorkspaceMember[];
}

export interface UpdateWorkspaceInput {
  name?: string;
  address?: string | null;
  website?: string | null;
  phone?: string | null;
}

export interface AnalyticsReport {
  generatedAt: Date;
  subscribers: number;
  workspaces: number;
  mrr: number;
  arr: number;
  active: number;
  trialing: number;
  pastDue: number;
  canceled30: number;
  overLimit: number;
}

export interface SettleReport {
  trialsExpired: number;
  pastDue: number;
  canceled: number;
}

export interface CreatePlanInput {
  code: string;
  name: string;
  priceMonthly?: number;
  currency?: string;
  custom?: boolean;
  trialDays?: number;
  active?: boolean;
  features?: string[];
  limits?: Record<string, unknown>;
}

export interface UpdatePlanInput {
  name?: string;
  priceMonthly?: number;
  custom?: boolean;
  trialDays?: number;
  active?: boolean;
  limits?: Record<string, unknown>;
}

/**
 * Plans, subscriptions, subscribers and usage for the platform console.
 *
 * A plan edit writes a new `plan_versions` row; a subscription keeps the version
 * it was sold on. The subscription status follows an explicit state machine and
 * the daily settle pass moves trials to canceled and unpaid periods to past_due.
 * Usage is measured from live tenant data on every read.
 */
@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(WorkspaceSubscriptionEntity)
    private readonly subscriptionsRepo: Repository<WorkspaceSubscriptionEntity>,
    @InjectRepository(PlanEntity)
    private readonly plansRepo: Repository<PlanEntity>,
    @InjectRepository(PlanVersionEntity)
    private readonly versionsRepo: Repository<PlanVersionEntity>,
    @InjectRepository(InvoiceEntity)
    private readonly invoicesRepo: Repository<InvoiceEntity>,
    @InjectRepository(PaymentEntity)
    private readonly paymentsRepo: Repository<PaymentEntity>,
    private readonly workspaces: WorkspacesService,
    private readonly audit: AuditService,
    @Inject(BILLING_PROVIDER) private readonly provider: BillingProvider,
    @Inject(DataSource) private readonly db: DataSource,
  ) {}

  async plans(): Promise<Plan[]> {
    const rows = await this.plansRepo.find();
    const byCode = new Map(rows.map((row) => [row.code, toPlan(row)]));
    for (const plan of PLANS) {
      if (!byCode.has(plan.code)) byCode.set(plan.code, { ...plan });
    }
    return [...byCode.values()].sort(
      (a, b) => a.priceMonthly - b.priceMonthly || a.name.localeCompare(b.name),
    );
  }

  /** Creates a custom plan; the code becomes the immutable identifier. */
  async createPlan(input: CreatePlanInput, actor: { id: number; username: string }): Promise<Plan> {
    const code = String(input.code ?? '').trim().toLowerCase();
    if (!/^[a-z][a-z0-9-]{1,30}$/.test(code)) {
      throw new BadRequestException(
        'Plan code must be 2-31 characters: lowercase letters, digits or dashes, starting with a letter',
      );
    }
    if (await this.plansRepo.findOne({ where: { code } })) {
      throw new ConflictException(`A plan with code ${code} already exists`);
    }
    const name = String(input.name ?? '').trim();
    if (!name || name.length > 60) {
      throw new BadRequestException('Plan name is required (max 60 characters)');
    }
    const price = input.priceMonthly ?? 0;
    if (!Number.isInteger(price) || price < 0 || price > LIMIT_CEILING) {
      throw new BadRequestException('Price must be a non-negative integer');
    }
    const trialDays = input.trialDays ?? 0;
    if (!Number.isInteger(trialDays) || trialDays < 0 || trialDays > 365) {
      throw new BadRequestException('Trial days must be an integer between 0 and 365');
    }
    const limits = BillingService.validateLimits(input.limits ?? {});
    const features = Array.isArray(input.features)
      ? input.features.map((feature) => String(feature).slice(0, 60)).slice(0, 20)
      : [];

    const active = input.active === undefined ? true : Boolean(input.active);
    const row = this.plansRepo.create({
      code,
      name,
      priceMonthly: price,
      currency: (input.currency ?? 'USD').slice(0, 8) || 'USD',
      custom: Boolean(input.custom),
      trialDays,
      features,
      limits,
      active,
    });
    const saved = await this.plansRepo.save(row);
    const plan = toPlan(saved);
    await this.createVersion(plan);

    await this.audit.record({
      workspaceId: null,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.plan_created',
      targetType: 'plan',
      targetLabel: code,
      metadata: { code, name, priceMonthly: price, trialDays, active },
    });

    return plan;
  }

  async subscriptions(): Promise<SubscriptionView[]> {
    const [overview, rows, planMap] = await Promise.all([
      this.workspaces.overview(),
      this.subscriptionsRepo.find(),
      this.planMap(),
    ]);
    const byWorkspace = new Map(rows.map((row) => [row.workspaceId, row]));
    return overview.map((workspace) => {
      const row = byWorkspace.get(workspace.id);
      const plan = (row ? planMap.get(row.planCode) : null) ?? defaultPlan();
      return {
        id: row?.id ?? null,
        workspaceId: workspace.id,
        workspaceName: workspace.name,
        planCode: plan.code,
        planName: plan.name,
        status: row?.status ?? 'active',
        provider: row?.provider ?? this.provider.name,
        periodStart: row?.periodStart ?? null,
        periodEnd: row?.periodEnd ?? null,
        trialEndsAt: row?.trialEndsAt ?? null,
        canceledAt: row?.canceledAt ?? null,
        assigned: Boolean(row),
      };
    });
  }

  /**
   * Subscribes a workspace (or changes its plan). A plan with trial days starts
   * in `trialing`; otherwise the first paid period starts now and is `active`.
   */
  async assign(
    workspaceId: number,
    planCode: string,
    actor: { id: number; username: string },
    options: { trialDays?: number } = {},
  ): Promise<SubscriptionView> {
    const plan = await this.findPlan(planCode);
    if (!plan) {
      throw new BadRequestException(`Unknown or inactive plan: ${planCode}`);
    }
    if (!(await this.workspaces.exists(workspaceId))) {
      throw new NotFoundException(`Workspace ${workspaceId} not found`);
    }
    const versionId = await this.latestVersionId(plan.code);
    const now = new Date();
    const trialDays = options.trialDays ?? plan.trialDays ?? 0;
    const periodEnd = new Date(now.getTime() + PERIOD_MS);
    const status: SubscriptionStatus = trialDays > 0 ? 'trialing' : 'active';

    let row = await this.subscriptionsRepo.findOne({ where: { workspaceId } });
    if (!row) {
      row = this.subscriptionsRepo.create({
        workspaceId,
        planCode: plan.code,
        status,
        provider: this.provider.name,
        externalId: null,
        periodStart: now,
        periodEnd,
        planVersionId: versionId,
        trialEndsAt: trialDays > 0 ? new Date(now.getTime() + trialDays * DAY_MS) : null,
        canceledAt: null,
      });
    } else {
      row.planCode = plan.code;
      row.status = status;
      row.periodStart = now;
      row.periodEnd = periodEnd;
      row.planVersionId = versionId;
      row.trialEndsAt = trialDays > 0 ? new Date(now.getTime() + trialDays * DAY_MS) : null;
      row.canceledAt = null;
    }
    const saved = await this.subscriptionsRepo.save(row);

    await this.audit.record({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.plan_assigned',
      targetType: 'workspace',
      targetId: workspaceId,
      metadata: { planCode: plan.code, status, trialDays, provider: this.provider.name },
    });

    return this.viewFor(saved, plan.name);
  }

  /** Moves a subscription through the state machine; invalid transitions are refused. */
  async transition(
    subscriptionId: number,
    next: SubscriptionStatus,
    actor: { id: number; username: string },
    reason?: string,
  ): Promise<SubscriptionView> {
    const row = await this.subscriptionsRepo.findOne({ where: { id: subscriptionId } });
    if (!row) throw new NotFoundException(`Subscription ${subscriptionId} not found`);
    if (row.status === next) {
      const plan = (await this.findPlan(row.planCode)) ?? defaultPlan();
      return this.viewFor(row, plan.name);
    }
    await this.applyTransition(row, next, actor, reason);
    const plan = (await this.findPlan(row.planCode)) ?? defaultPlan();
    return this.viewFor(row, plan.name);
  }

  /**
   * Daily lifecycle pass: expired trials are canceled, unpaid periods move to
   * past_due, and past_due rows beyond the grace window are canceled.
   */
  async settle(now: Date = new Date()): Promise<SettleReport> {
    let trialsExpired = 0;
    let pastDue = 0;
    let canceled = 0;
    const system = { id: 0, username: 'system' };

    for (const row of await this.subscriptionsRepo.find({ where: { status: 'trialing' } })) {
      if (row.trialEndsAt && row.trialEndsAt.getTime() <= now.getTime()) {
        await this.applyTransition(row, 'canceled', system, 'trial_expired', now);
        trialsExpired += 1;
      }
    }
    for (const row of await this.subscriptionsRepo.find({ where: { status: 'active' } })) {
      if (row.periodEnd && row.periodEnd.getTime() <= now.getTime()) {
        await this.applyTransition(row, 'past_due', system, 'period_ended', now);
        pastDue += 1;
      }
    }
    for (const row of await this.subscriptionsRepo.find({ where: { status: 'past_due' } })) {
      if (row.periodEnd && row.periodEnd.getTime() + GRACE_MS <= now.getTime()) {
        await this.applyTransition(row, 'canceled', system, 'dunning_exhausted', now);
        canceled += 1;
      }
    }

    if (trialsExpired || pastDue || canceled) {
      await this.audit.record({
        workspaceId: null,
        actorUserId: 0,
        actorUsername: 'system',
        action: 'billing.settle',
        targetType: 'billing',
        metadata: { trialsExpired, pastDue, canceled },
      });
    }
    return { trialsExpired, pastDue, canceled };
  }

  /** Every app account that belongs to at least one workspace. */
  async subscribers(): Promise<SubscriberView[]> {
    const [users, memberships, planMap] = await Promise.all([
      this.db.query(
        `SELECT u.id, u.username, u.email, u.display_name AS "displayName", u.phone,
                COALESCE(lifecycle.action <> 'billing.subscriber.suspend', true) AS active,
                u.created_at AS "createdAt"
           FROM users u
           LEFT JOIN LATERAL (
             SELECT action
               FROM audit_log
              WHERE target_type = 'user' AND target_id = u.id::text
                AND action = ANY(ARRAY['billing.subscriber.suspend', 'billing.subscriber.activate']::text[])
              ORDER BY id DESC
              LIMIT 1
           ) lifecycle ON true
          WHERE u.realm = 'app'
            AND EXISTS (SELECT 1 FROM workspaces w WHERE w.owner_user_id = u.id)
          ORDER BY u.id DESC
          LIMIT 500`,
      ),
      this.membershipRows(),
      this.planMap(),
    ]);
    const rows = Array.isArray(memberships) ? memberships : [];
    const byUser = new Map<number, Array<Record<string, unknown>>>();
    for (const row of rows) {
      const userId = Number(row.user_id);
      const list = byUser.get(userId) ?? [];
      list.push(row);
      byUser.set(userId, list);
    }
    return (Array.isArray(users) ? users : []).map((user) => {
      const list = byUser.get(Number(user.id)) ?? [];
      let best: { price: number; planCode: string; status: SubscriptionStatus } | null = null;
      let monthly = 0;
      for (const entry of list) {
        const price = Number(entry.price_monthly ?? 0);
        const status = String(entry.status ?? 'active') as SubscriptionStatus;
        if (status === 'active' || status === 'trialing') monthly += price;
        if (!best || price > best.price) {
          best = { price, planCode: String(entry.plan_code ?? 'free'), status };
        }
      }
      const plan = best ? planMap.get(best.planCode) : null;
      return {
        id: Number(user.id),
        username: String(user.username),
        email: user.email ?? null,
        displayName: String(user.displayName ?? user.username),
        phone: user.phone ?? null,
        active: Boolean(user.active),
        createdAt: new Date(user.createdAt),
        workspaces: new Set(list.map((entry) => Number(entry.workspace_id))).size,
        planCode: plan ? plan.code : null,
        planName: plan ? plan.name : null,
        status: best ? best.status : null,
        monthly,
      };
    });
  }

  /** One subscriber with the workspaces, plans and monthly value it holds. */
  async subscriber(userId: number): Promise<SubscriberDetail | null> {
    const users = await this.db.query(
        `SELECT u.id, u.username, u.email, u.display_name AS "displayName", u.phone,
              first_name AS "firstName", last_name AS "lastName",
              to_char(birth_date, 'YYYY-MM-DD') AS "birthDate", nationality,
              address_line AS "addressLine",
              COALESCE(lifecycle.action <> 'billing.subscriber.suspend', true) AS active,
              u.created_at AS "createdAt"
         FROM users u
         LEFT JOIN LATERAL (
           SELECT action
             FROM audit_log
            WHERE target_type = 'user' AND target_id = u.id::text
              AND action = ANY(ARRAY['billing.subscriber.suspend', 'billing.subscriber.activate']::text[])
            ORDER BY id DESC
            LIMIT 1
         ) lifecycle ON true
        WHERE u.id = $1 AND u.realm = 'app'
          AND EXISTS (SELECT 1 FROM workspaces w WHERE w.owner_user_id = u.id)`,
      [userId],
    );
    const user = Array.isArray(users) ? users[0] : null;
    if (!user) return null;

    const [rows, planMap] = await Promise.all([this.membershipRows(userId), this.planMap()]);
    const list = Array.isArray(rows) ? rows : [];
    const workspaceIds = [...new Set(list.map((entry) => Number(entry.workspace_id)))];
    type WorkspaceControlRow = {
      workspace_id: number;
      workspace_status: string | null;
      workspace_is_default: boolean;
      owner_user_id: number | null;
      owner_username: string | null;
      owner_display_name: string | null;
      candidate_user_id: number | null;
      candidate_username: string | null;
      candidate_display_name: string | null;
    };
    const controlRows: WorkspaceControlRow[] = workspaceIds.length
      ? await this.db.query(
        `SELECT w.id AS workspace_id, w.status AS workspace_status,
                w.is_default AS workspace_is_default, w.owner_user_id,
                owner.username AS owner_username,
                owner.display_name AS owner_display_name,
                candidate.user_id AS candidate_user_id,
                candidate.username AS candidate_username,
                candidate.display_name AS candidate_display_name
           FROM workspaces w
           LEFT JOIN users owner ON owner.id = w.owner_user_id
           LEFT JOIN LATERAL (
             SELECT u.id AS user_id, u.username,
                    u.display_name AS display_name
               FROM memberships m
               JOIN users u ON u.id = m.user_id
              WHERE m.workspace_id = w.id AND m.is_active = true
                AND m.role = 'manager'
                AND (m.expires_at IS NULL OR m.expires_at > now())
                AND u.realm = 'app' AND u.is_active = true
              ORDER BY u.display_name, u.username, u.id
           ) candidate ON true
          WHERE w.id = ANY($1::int[])
          ORDER BY w.id, candidate.display_name, candidate.username`,
        [workspaceIds],
      )
      : [];
    const controls = new Map<number, {
      status: string;
      isDefault: boolean;
      ownerUserId: number | null;
      ownerUsername: string | null;
      ownerDisplayName: string | null;
      eligibleOwners: Array<{ id: number; username: string; displayName: string }>;
    }>();
    for (const entry of controlRows) {
      const workspaceId = Number(entry.workspace_id);
      let control = controls.get(workspaceId);
      if (!control) {
        control = {
          status: String(entry.workspace_status ?? 'active'),
          isDefault: Boolean(entry.workspace_is_default),
          ownerUserId: entry.owner_user_id === null ? null : Number(entry.owner_user_id),
          ownerUsername: entry.owner_username ?? null,
          ownerDisplayName: entry.owner_display_name ?? null,
          eligibleOwners: [],
        };
        controls.set(workspaceId, control);
      }
      if (entry.candidate_user_id !== null) {
        control.eligibleOwners.push({
          id: Number(entry.candidate_user_id),
          username: String(entry.candidate_username),
          displayName: String(entry.candidate_display_name ?? entry.candidate_username),
        });
      }
    }
    const memberships: SubscriberWorkspace[] = list.map((entry) => {
      const planCode = String(entry.plan_code ?? 'free');
      const plan = planMap.get(planCode) ?? defaultPlan();
      const status = String(entry.status ?? 'active') as SubscriptionStatus;
      const price = Number(entry.price_monthly ?? 0);
      const control = controls.get(Number(entry.workspace_id));
      return {
        workspaceId: Number(entry.workspace_id),
        workspaceName: String(entry.workspace_name ?? ''),
        role: String(entry.role ?? 'member'),
        workspaceStatus: control?.status ?? 'active',
        workspaceIsDefault: control?.isDefault ?? false,
        ownerUserId: control?.ownerUserId ?? null,
        ownerUsername: control?.ownerUsername ?? null,
        ownerDisplayName: control?.ownerDisplayName ?? null,
        eligibleOwners: control?.eligibleOwners ?? [],
        planCode: plan.code,
        planName: plan.name,
        status,
        periodEnd: entry.period_end ? new Date(entry.period_end) : null,
        monthly: price,
        address: entry.address ?? null,
        website: entry.website ?? null,
        phone: entry.phone ?? null,
      };
    });
    const monthly = memberships
      .filter((item) => item.status === 'active' || item.status === 'trialing')
      .reduce((sum, item) => sum + item.monthly, 0);
    const best = memberships.reduce<SubscriberWorkspace | null>(
      (acc, item) => (!acc || item.monthly > acc.monthly ? item : acc),
      null,
    );

    const plan = best ? planMap.get(best.planCode) : null;
    return {
      id: Number(user.id),
      username: String(user.username),
      email: user.email ?? null,
      displayName: String(user.displayName ?? user.username),
      phone: user.phone ?? null,
      active: Boolean(user.active),
      createdAt: new Date(user.createdAt),
      workspaces: memberships.length,
      planCode: plan ? plan.code : null,
      planName: plan ? plan.name : null,
      status: best ? best.status : null,
      monthly,
      firstName: user.firstName ?? null,
      lastName: user.lastName ?? null,
      birthDate: user.birthDate ? String(user.birthDate).slice(0, 10) : null,
      nationality: user.nationality ?? null,
      addressLine: user.addressLine ?? null,
      memberships,
    };
  }

  /** Updates only the app account profile; memberships and subscription state are independent. */
  async updateSubscriber(
    userId: number,
    input: UpdateSubscriberInput,
    actor: { id: number; username: string },
  ): Promise<SubscriberDetail> {
    const fields: Array<keyof UpdateSubscriberInput> = [
      'username', 'displayName', 'email', 'phone', 'firstName', 'lastName',
      'birthDate', 'nationality', 'addressLine',
    ];
    if (!fields.some((field) => input[field] !== undefined)) {
      throw new BadRequestException('Provide at least one subscriber field to update');
    }

    try {
      await this.db.transaction(async (manager) => {
        const users = manager.getRepository(UserEntity);
        const user = await users.findOne({
          where: { id: userId, realm: 'app' },
          lock: { mode: 'pessimistic_write' },
        });
        if (!user) throw new NotFoundException('Subscriber not found');

        const changes: Array<Record<string, unknown>> = [];
        for (const field of fields) {
          const raw = input[field];
          if (raw === undefined) continue;
          const nullable = field !== 'username' && field !== 'displayName';
          const normalized = typeof raw === 'string' ? raw.trim() : raw;
          if (field === 'displayName' && !normalized) {
            throw new BadRequestException('Display name cannot be empty');
          }
          if (field === 'birthDate' && normalized && !isValidIsoDate(String(normalized))) {
            throw new BadRequestException('Birth date must be a valid YYYY-MM-DD date');
          }
          const after = nullable && normalized === '' ? null : normalized;
          const before = user[field];
          if (before === after) continue;
          (user as unknown as Record<string, unknown>)[field] = after;
          changes.push({ field, before: before ?? null, after });
        }
        if (!changes.length) return;

        const saved = await users.save(user);
        await this.audit.recordOrFail({
          workspaceId: null,
          actorUserId: actor.id,
          actorUsername: actor.username,
          actorType: 'console',
          action: 'billing.subscriber.update',
          category: 'write',
          severity: 'notice',
          targetType: 'user',
          targetId: saved.id,
          targetLabel: saved.username,
          outcome: 'success',
          summary: `${actor.username} updated subscriber ${saved.username}`,
          changes,
        }, manager);
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException('That username is already in use');
      }
      throw error;
    }

    const updated = await this.subscriber(userId);
    if (!updated) throw new NotFoundException('Subscriber not found');
    return updated;
  }

  /** A subscriber suspension locks every active, non-default workspace they own. */
  async setSubscriberStatus(
    userId: number,
    active: boolean,
    reason: string,
    actor: { id: number; username: string },
  ): Promise<SubscriberDetail> {
    if (reason.trim().length < 3) throw new BadRequestException('A reason of at least 3 characters is required');
    await this.db.transaction(async (manager) => {
      const users = manager.getRepository(UserEntity);
      const user = await users.findOne({
        where: { id: userId, realm: 'app' },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user) throw new NotFoundException('Subscriber not found');
      const lifecycleRows = await manager.query(
        `SELECT action FROM audit_log
          WHERE target_type = 'user' AND target_id = $1
            AND action = ANY($2::text[])
          ORDER BY id DESC LIMIT 1`,
        [String(userId), ['billing.subscriber.suspend', 'billing.subscriber.activate']],
      );
      const previousActive = lifecycleRows?.[0]?.action !== 'billing.subscriber.suspend';
      if (previousActive === active) return;

      const workspaceRepo = manager.getRepository(WorkspaceEntity);
      const ownedWorkspaces = await workspaceRepo.find({
        where: { ownerUserId: userId },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const changed: WorkspaceEntity[] = [];
      if (!active) {
        for (const workspace of ownedWorkspaces) {
          if (workspace.status !== 'active' || workspace.isDefault) continue;
          workspace.status = 'suspended';
          workspace.statusChangedAt = new Date();
          const saved = await workspaceRepo.save(workspace);
          await this.audit.recordOrFail({
            workspaceId: workspace.id,
            actorUserId: actor.id,
            actorUsername: actor.username,
            actorType: 'console',
            action: 'workspace.suspended',
            category: 'security',
            severity: 'critical',
            targetType: 'workspace',
            targetId: workspace.id,
            targetLabel: workspace.name,
            outcome: 'success',
            reason: reason.trim(),
            summary: `${actor.username} suspended workspace ${workspace.name} with its subscriber`,
            metadata: { source: 'subscriber', subscriberId: userId },
            changes: [{ field: 'status', before: 'active', after: 'suspended' }],
          }, manager);
          changed.push(saved);
        }
        if (!changed.length) {
          throw new BadRequestException('This subscriber has no active, non-default workspace to suspend');
        }
      } else {
        const suspendedIds = ownedWorkspaces.filter((workspace) => workspace.status === 'suspended').map((workspace) => workspace.id);
        const latestEvents: Array<{ workspace_id: number; action: string; metadata: unknown }> = suspendedIds.length
          ? await manager.query(
            `SELECT DISTINCT ON (workspace_id) workspace_id, action, metadata
               FROM audit_log
              WHERE workspace_id = ANY($1::int[])
                AND target_type = 'workspace' AND action = ANY($2::text[])
              ORDER BY workspace_id, id DESC`,
            [suspendedIds, ['workspace.active', 'workspace.suspended', 'workspace.archived']],
          )
          : [];
        const subscriberSuspended = new Set(latestEvents.filter((event) => {
          const metadata = event.metadata && typeof event.metadata === 'object'
            ? event.metadata as Record<string, unknown>
            : {};
          return event.action === 'workspace.suspended'
            && metadata.source === 'subscriber'
            && Number(metadata.subscriberId) === userId;
        }).map((event) => Number(event.workspace_id)));
        for (const workspace of ownedWorkspaces) {
          if (!subscriberSuspended.has(workspace.id) || workspace.status !== 'suspended' || workspace.isDefault) continue;
          workspace.status = 'active';
          workspace.statusChangedAt = new Date();
          const saved = await workspaceRepo.save(workspace);
          await this.audit.recordOrFail({
            workspaceId: workspace.id,
            actorUserId: actor.id,
            actorUsername: actor.username,
            actorType: 'console',
            action: 'workspace.active',
            category: 'security',
            severity: 'notice',
            targetType: 'workspace',
            targetId: workspace.id,
            targetLabel: workspace.name,
            outcome: 'success',
            reason: reason.trim(),
            summary: `${actor.username} resumed workspace ${workspace.name} with its subscriber`,
            metadata: { source: 'subscriber', subscriberId: userId },
            changes: [{ field: 'status', before: 'suspended', after: 'active' }],
          }, manager);
          changed.push(saved);
        }
      }
      await this.audit.recordOrFail({
        workspaceId: null,
        actorUserId: actor.id,
        actorUsername: actor.username,
        actorType: 'console',
        action: active ? 'billing.subscriber.activate' : 'billing.subscriber.suspend',
        category: 'security',
        severity: 'critical',
        targetType: 'user',
        targetId: user.id,
        targetLabel: user.username,
        outcome: 'success',
        reason: reason.trim(),
        summary: `${actor.username} ${active ? 'resumed' : 'suspended'} subscriber ${user.username}`,
        metadata: { workspaceIds: changed.map((workspace) => workspace.id) },
        changes: [{ field: 'workspaceAccess', before: previousActive, after: active }],
      }, manager);
    });

    const updated = await this.subscriber(userId);
    if (!updated) throw new NotFoundException('Subscriber not found');
    return updated;
  }

  /**
   * The workspace directory: every workspace with its owner, plan, subscription
   * state and live usage. One call powers the console hub, so the page cannot
   * show a plan that disagrees with the usage report.
   */
  async workspaceDirectory(): Promise<WorkspaceDirectoryRow[]> {
    const [report, rows, planMap, propertyRows, ownerRows] = await Promise.all([
      this.usage(),
      this.subscriptionsRepo.find(),
      this.planMap(),
      this.db.query(`SELECT id, name, status FROM workspaces`),
      this.db.query(
        `SELECT w.id AS workspace_id,
                u.id, u.username, u.display_name AS "displayName"
           FROM workspaces w
           LEFT JOIN users u ON u.id = w.owner_user_id
          WHERE u.id IS NULL OR (u.realm = 'app' AND u.is_active = true)`,
      ),
    ]);
    const subByWorkspace = new Map(rows.map((row) => [row.workspaceId, row]));
    const props = new Map<number, { name: string; status: string }>(
      (Array.isArray(propertyRows) ? propertyRows : []).map((row: Record<string, unknown>) => [
        Number(row.id),
        { name: String(row.name ?? ''), status: String(row.status ?? 'active') },
      ]),
    );
    const owners = new Map<number, { id: number; username: string; displayName: string }>(
      (Array.isArray(ownerRows) ? ownerRows : []).map((row: Record<string, unknown>) => [
        Number(row.workspace_id),
        { id: Number(row.id), username: String(row.username), displayName: String(row.displayName ?? row.username) },
      ]),
    );

    return report.workspaces.map((workspace) => {
      const sub = subByWorkspace.get(workspace.workspaceId);
      const plan = planMap.get(workspace.planCode) ?? defaultPlan();
      const property = props.get(workspace.workspaceId);
      return {
        id: workspace.workspaceId,
        name: property?.name || workspace.workspaceName,
        status: property?.status ?? 'active',
        owner: owners.get(workspace.workspaceId) ?? null,
        planCode: plan.code,
        planName: plan.name,
        subscriptionStatus: sub?.status ?? 'active',
        monthly: plan.priceMonthly,
        assets: workspace.usage.assets,
        members: workspace.usage.members,
        findings: workspace.usage.findings,
        overLimit: workspace.violations.length,
      };
    });
  }

  /** One workspace with its properties, plan, usage, limits and members. */
  async workspaceDetail(workspaceId: number): Promise<WorkspaceDetail | null> {
    const rows = await this.workspaceDirectory();
    const row = rows.find((item) => item.id === workspaceId);
    if (!row) return null;

    const [usage, propertyRows, memberRows, sub] = await Promise.all([
      this.usageFor(workspaceId),
      this.db.query(`SELECT address, website, phone FROM workspaces WHERE id = $1`, [workspaceId]),
      this.db.query(
        `SELECT u.id, u.username, u.display_name AS "displayName", m.role, m.is_active AS active
           FROM memberships m
           JOIN users u ON u.id = m.user_id
          WHERE m.workspace_id = $1
          ORDER BY m.id`,
        [workspaceId],
      ),
      this.subscriptionsRepo.findOne({ where: { workspaceId } }),
    ]);

    const property = (Array.isArray(propertyRows) ? propertyRows[0] : null) ?? {};
    const membersList: WorkspaceMember[] = (Array.isArray(memberRows) ? memberRows : []).map(
      (member: Record<string, unknown>) => ({
        id: Number(member.id),
        username: String(member.username),
        displayName: String(member.displayName ?? member.username),
        role: String(member.role ?? 'member'),
        active: Boolean(member.active),
      }),
    );

    return {
      ...row,
      address: property.address ?? null,
      website: property.website ?? null,
      phone: property.phone ?? null,
      trialEndsAt: sub?.trialEndsAt ?? null,
      periodEnd: sub?.periodEnd ?? null,
      limits: usage?.limits ?? {
        maxWorkspaces: null,
        maxAssets: null,
        maxFindings: null,
        maxMembers: null,
        maxScans: null,
        maxSmtpServers: null,
        maxEmailSends: null,
      },
      usage: usage?.usage ?? {
        workspaces: 1,
        assets: row.assets,
        findings: row.findings,
        members: row.members,
        scans: 0,
        smtpServers: 0,
        emailSends: 0,
      },
      violations: usage?.violations ?? [],
      membersList,
    };
  }

  /** Renames a workspace or updates its business contact details. */
  async updateWorkspace(
    workspaceId: number,
    input: UpdateWorkspaceInput,
    actor: { id: number; username: string },
  ): Promise<WorkspaceDetail> {
    if (!(await this.workspaces.exists(workspaceId))) {
      throw new NotFoundException(`Workspace ${workspaceId} not found`);
    }
    const name = input.name?.trim();
    if (name !== undefined) {
      if (name.length < 2 || name.length > 120) {
        throw new BadRequestException('Workspace name must be 2-120 characters');
      }
      await this.workspaces.rename(workspaceId, name);
    }
    if (input.address !== undefined || input.website !== undefined || input.phone !== undefined) {
      await this.workspaces.setBusiness(workspaceId, {
        address: input.address ?? null,
        website: input.website ?? null,
        phone: input.phone ?? null,
      });
    }

    await this.audit.record({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.workspace_updated',
      targetType: 'workspace',
      targetId: workspaceId,
      metadata: {
        name: name ?? null,
        address: input.address ?? null,
        website: input.website ?? null,
        phone: input.phone ?? null,
      },
    });

    const detail = await this.workspaceDetail(workspaceId);
    if (!detail) throw new NotFoundException(`Workspace ${workspaceId} not found`);
    return detail;
  }

  /** Transfers ownership only to an active manager membership. */
  async transferOwner(
    workspaceId: number,
    ownerUserId: number,
    actor: { id: number; username: string },
  ): Promise<WorkspaceDetail> {
    await this.workspaces.assignOwner(workspaceId, ownerUserId);
    await this.audit.record({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.workspace_owner_transferred',
      targetType: 'workspace',
      targetId: workspaceId,
      metadata: { ownerUserId },
    });
    const detail = await this.workspaceDetail(workspaceId);
    if (!detail) throw new NotFoundException(`Workspace ${workspaceId} not found`);
    return detail;
  }

  async analytics(): Promise<AnalyticsReport> {
    const rows = await this.db.query(`
      SELECT
        (SELECT count(DISTINCT owner_user_id)::int FROM workspaces WHERE owner_user_id IS NOT NULL) AS subscribers,
        (SELECT count(*)::int FROM workspaces) AS workspaces,
        (SELECT coalesce(sum(v.price_monthly), 0)::int
           FROM workspace_subscriptions s
           JOIN plan_versions v ON v.id = s.plan_version_id
          WHERE s.status IN ('active', 'trialing')) AS mrr,
        (SELECT count(*)::int FROM workspace_subscriptions WHERE status = 'active') AS active,
        (SELECT count(*)::int FROM workspace_subscriptions WHERE status = 'trialing') AS trialing,
        (SELECT count(*)::int FROM workspace_subscriptions WHERE status = 'past_due') AS past_due,
        (SELECT count(*)::int FROM workspace_subscriptions
          WHERE status = 'canceled' AND canceled_at >= now() - interval '30 days') AS "canceled30"
    `);
    const row = (Array.isArray(rows) ? rows[0] : null) ?? {};
    const usage = await this.usage();
    return {
      generatedAt: new Date(),
      subscribers: Number(row.subscribers ?? 0),
      workspaces: Number(row.workspaces ?? 0),
      mrr: Number(row.mrr ?? 0),
      arr: Number(row.mrr ?? 0) * 12,
      active: Number(row.active ?? 0),
      trialing: Number(row.trialing ?? 0),
      pastDue: Number(row.past_due ?? 0),
      canceled30: Number(row.canceled30 ?? 0),
      overLimit: usage.workspaces.filter((item) => !item.allowed).length,
    };
  }

  async invoices(): Promise<InvoiceEntity[]> {
    return this.invoicesRepo.find({ order: { id: 'DESC' }, take: 100 });
  }

  async payments(): Promise<PaymentEntity[]> {
    return this.paymentsRepo.find({ order: { id: 'DESC' }, take: 100 });
  }

  /**
   * Saves limit overrides for one plan. Only known keys are accepted; a `null`
   * value means unlimited and an absent key keeps the current value. A new plan
   * version is written so existing subscriptions keep the limits they were sold on.
   * Catalog plans that were never edited are materialized into the database first.
   */
  async setLimits(
    planCode: string,
    limits: Record<string, unknown>,
    actor: { id: number; username: string },
  ): Promise<Plan> {
    return this.updatePlan(planCode, { limits }, actor);
  }

  /**
   * Updates plan metadata and/or limits. Catalog-only plans are materialized on
   * first edit. The plan code stays immutable.
   */
  async updatePlan(
    planCode: string,
    input: UpdatePlanInput,
    actor: { id: number; username: string },
  ): Promise<Plan> {
    const code = String(planCode ?? '').trim().toLowerCase();
    const row = await this.requirePlanRow(code);
    const before = {
      name: row.name,
      priceMonthly: row.priceMonthly,
      custom: row.custom,
      trialDays: row.trialDays,
      active: row.active,
    };

    if (input.name !== undefined) {
      const name = String(input.name ?? '').trim();
      if (!name || name.length > 60) {
        throw new BadRequestException('Plan name is required (max 60 characters)');
      }
      row.name = name;
    }
    if (input.priceMonthly !== undefined) {
      const price = input.priceMonthly;
      if (!Number.isInteger(price) || price < 0 || price > LIMIT_CEILING) {
        throw new BadRequestException('Price must be a non-negative integer');
      }
      row.priceMonthly = price;
    }
    if (input.custom !== undefined) {
      row.custom = Boolean(input.custom);
    }
    if (input.trialDays !== undefined) {
      const trialDays = input.trialDays;
      if (!Number.isInteger(trialDays) || trialDays < 0 || trialDays > 365) {
        throw new BadRequestException('Trial days must be an integer between 0 and 365');
      }
      row.trialDays = trialDays;
    }
    if (input.active !== undefined) {
      row.active = Boolean(input.active);
    }

    let cleanLimits: Partial<PlanLimits> | undefined;
    if (input.limits !== undefined) {
      cleanLimits = BillingService.validateLimits(input.limits ?? {});
      if (Object.keys(cleanLimits).length === 0) {
        throw new BadRequestException('No limits were provided');
      }
      row.limits = { ...(row.limits ?? {}), ...cleanLimits };
    }

    if (
      input.name === undefined
      && input.priceMonthly === undefined
      && input.custom === undefined
      && input.trialDays === undefined
      && input.active === undefined
      && input.limits === undefined
    ) {
      throw new BadRequestException('No plan fields were provided');
    }

    const saved = await this.plansRepo.save(row);
    const plan = toPlan(saved);
    await this.createVersion(plan);

    await this.audit.record({
      workspaceId: null,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.plan_updated',
      targetType: 'plan',
      targetLabel: code,
      metadata: {
        planCode: code,
        before,
        after: {
          name: plan.name,
          priceMonthly: plan.priceMonthly,
          custom: plan.custom,
          trialDays: plan.trialDays,
          active: plan.active,
        },
        ...(cleanLimits ? { limits: cleanLimits } : {}),
      },
    });

    return plan;
  }

  /** Loads a plan row, or materializes it from the catalog on first edit. */
  private async requirePlanRow(code: string): Promise<PlanEntity> {
    const existing = await this.plansRepo.findOne({ where: { code } });
    if (existing) return existing;
    const catalog = planByCode(code);
    if (!catalog) throw new NotFoundException(`Plan ${code} not found`);
    const row = this.plansRepo.create({
      code: catalog.code,
      name: catalog.name,
      priceMonthly: catalog.priceMonthly,
      currency: catalog.currency,
      custom: catalog.custom,
      trialDays: catalog.trialDays ?? 0,
      features: [...(catalog.features ?? [])],
      limits: { ...(catalog.limits ?? {}) },
      active: catalog.active !== false,
    });
    return this.plansRepo.save(row);
  }

  async usage(): Promise<UsageReport> {
    const [overview, rows, planMap] = await Promise.all([
      this.workspaces.overview(),
      this.subscriptionsRepo.find(),
      this.planMap(),
    ]);
    const byWorkspace = new Map(rows.map((row) => [row.workspaceId, row]));

    const workspaces: WorkspaceUsageView[] = await Promise.all(overview.map(async (workspace) => {
      const row = byWorkspace.get(workspace.id);
      const plan = (row ? planMap.get(row.planCode) : null) ?? defaultPlan();
      const usage: Usage = {
        workspaces: 1,
        assets: workspace.assetCount,
        findings: workspace.findings,
        members: workspace.userCount,
        scans: await this.countScans(workspace.id, workspace.schemaName),
        smtpServers: await this.countSmtpServers(workspace.id),
        emailSends: await this.countEmailSends(workspace.id),
      };
      const result = evaluateEntitlements(plan, usage);
      return {
        workspaceId: workspace.id,
        workspaceName: workspace.name,
        planCode: plan.code,
        usage,
        limits: plan.limits,
        allowed: result.allowed,
        violations: result.violations,
      };
    }));

    const totals: Usage = {
      workspaces: overview.length,
      assets: overview.reduce((sum, item) => sum + item.assetCount, 0),
      findings: overview.reduce((sum, item) => sum + item.findings, 0),
      members: overview.reduce((sum, item) => sum + item.userCount, 0),
      scans: workspaces.reduce((sum, item) => sum + item.usage.scans, 0),
      smtpServers: workspaces.reduce((sum, item) => sum + item.usage.smtpServers, 0),
      emailSends: workspaces.reduce((sum, item) => sum + item.usage.emailSends, 0),
    };

    return { generatedAt: new Date(), totals, workspaces };
  }

  /** Usage and limits for one workspace (used by write-time enforcement). */
  async usageFor(workspaceId: number): Promise<WorkspaceUsageView | null> {
    const overview = await this.workspaces.overview();
    const workspace = overview.find((item) => item.id === workspaceId);
    if (!workspace) return null;

    const [row, planMap] = await Promise.all([
      this.subscriptionsRepo.findOne({ where: { workspaceId } }),
      this.planMap(),
    ]);
    const plan = (row ? planMap.get(row.planCode) : null) ?? defaultPlan();
    const usage: Usage = {
      workspaces: 1,
      assets: workspace.assetCount,
      findings: workspace.findings,
      members: workspace.userCount,
      scans: await this.countScans(workspace.id, workspace.schemaName),
      smtpServers: await this.countSmtpServers(workspace.id),
      emailSends: await this.countEmailSends(workspace.id),
    };
    const result = evaluateEntitlements(plan, usage);
    return {
      workspaceId: workspace.id,
      workspaceName: workspace.name,
      planCode: plan.code,
      usage,
      limits: plan.limits,
      allowed: result.allowed,
      violations: result.violations,
    };
  }

  /** Validates a partial limits document; throws on an unknown key or bad value. */
  private static validateLimits(input: Record<string, unknown>): Partial<PlanLimits> {
    const clean: Partial<PlanLimits> = {};
    for (const [key, value] of Object.entries(input ?? {})) {
      if (!(LIMIT_KEYS as readonly string[]).includes(key)) {
        throw new BadRequestException(`Unknown limit: ${key}`);
      }
      if (value === null) {
        clean[key as LimitKey] = null;
        continue;
      }
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > LIMIT_CEILING) {
        throw new BadRequestException(`Limit ${key} must be a non-negative integer or null`);
      }
      clean[key as LimitKey] = value;
    }
    return clean;
  }

  private async applyTransition(
    row: WorkspaceSubscriptionEntity,
    next: SubscriptionStatus,
    actor: { id: number; username: string },
    reason?: string,
    now: Date = new Date(),
  ): Promise<void> {
    const from = row.status;
    const allowed = TRANSITIONS[from] ?? [];
    if (!allowed.includes(next)) {
      throw new BadRequestException(`Cannot move a ${from} subscription to ${next}`);
    }

    row.status = next;
    if (next === 'canceled') {
      row.canceledAt = now;
    } else if (next === 'active') {
      row.canceledAt = null;
      if (!row.periodStart || (row.periodEnd && row.periodEnd.getTime() <= now.getTime())) {
        row.periodStart = now;
        row.periodEnd = new Date(now.getTime() + PERIOD_MS);
      }
      row.trialEndsAt = null;
    }
    await this.subscriptionsRepo.save(row);

    await this.audit.record({
      workspaceId: row.workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'billing.subscription_transition',
      targetType: 'subscription',
      targetId: row.id,
      metadata: { from, to: next, reason: reason ?? null, planCode: row.planCode },
    });
  }

  private async createVersion(plan: Plan): Promise<PlanVersionEntity> {
    return this.versionsRepo.save(
      this.versionsRepo.create({
        planCode: plan.code,
        limits: plan.limits,
        priceMonthly: plan.priceMonthly,
        currency: plan.currency,
        features: plan.features,
        trialDays: plan.trialDays ?? 0,
      }),
    );
  }

  /** The newest version for a plan, created on demand when none exists yet. */
  private async latestVersionId(planCode: string): Promise<number | null> {
    const found = await this.versionsRepo.find({ where: { planCode }, order: { id: 'DESC' }, take: 1 });
    if (found[0]) return found[0].id;
    const plan = await this.findPlan(planCode);
    if (!plan) return null;
    const created = await this.createVersion(plan);
    return created.id;
  }

  private membershipRows(userId?: number): Promise<Array<Record<string, any>>> {
    const sql = `
      SELECT m.user_id, m.workspace_id, m.role,
             w.name AS workspace_name,
             w.address, w.website, w.phone,
             s.plan_code, s.status, s.period_end,
             v.price_monthly
        FROM memberships m
        JOIN workspaces w ON w.id = m.workspace_id
        LEFT JOIN workspace_subscriptions s ON s.workspace_id = m.workspace_id
        LEFT JOIN plan_versions v ON v.id = s.plan_version_id
       WHERE w.owner_user_id = m.user_id ${userId ? 'AND w.owner_user_id = $1' : ''}
       ORDER BY m.workspace_id`;
    return userId ? this.db.query(sql, [userId]) : this.db.query(sql);
  }

  private viewFor(row: WorkspaceSubscriptionEntity, planName: string): SubscriptionView {
    return {
      id: row.id,
      workspaceId: row.workspaceId,
      workspaceName: '',
      planCode: row.planCode,
      planName,
      status: row.status,
      provider: row.provider,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
      trialEndsAt: row.trialEndsAt,
      canceledAt: row.canceledAt,
      assigned: true,
    };
  }

  /** Active plans by code, with the catalog filling any gap. */
  private async planMap(): Promise<Map<string, Plan>> {
    const rows = await this.plansRepo.find();
    const map = new Map(rows.filter((row) => row.active).map((row) => [row.code, toPlan(row)]));
    for (const plan of PLANS) {
      if (!map.has(plan.code)) map.set(plan.code, { ...plan });
    }
    return map;
  }

  private async findPlan(planCode: string): Promise<Plan | null> {
    const row = await this.plansRepo.findOne({ where: { code: planCode } });
    if (row) return row.active ? toPlan(row) : null;
    return planByCode(planCode) ?? null;
  }

  /** Detection runs in the last 30 days, from the tenant schema or the public fallback. */
  private async countScans(workspaceId: number, schemaName: string | null): Promise<number> {
    try {
      const rows = schemaName
        ? await this.db.query(
          `SELECT count(*)::int AS count FROM "${schemaName}".asset_detection_runs
            WHERE started_at >= now() - interval '30 days'`,
        )
        : await this.db.query(
          `SELECT count(*)::int AS count FROM public.asset_detection_runs
            WHERE workspace_id = $1 AND started_at >= now() - interval '30 days'`,
          [workspaceId],
        );
      return Number(rows?.[0]?.count ?? 0);
    } catch {
      return 0;
    }
  }

  private async countSmtpServers(workspaceId: number): Promise<number> {
    try {
      const rows = await this.db.query(
        `SELECT count(*)::int AS count FROM workspace_smtp_servers WHERE workspace_id = $1 AND active`,
        [workspaceId],
      );
      return Number(rows?.[0]?.count ?? 0);
    } catch {
      return 0;
    }
  }

  /** Email deliveries in the last 30 days, joined through the email subscription. */
  private async countEmailSends(workspaceId: number): Promise<number> {
    try {
      const rows = await this.db.query(
        `SELECT count(*)::int AS count
           FROM delivery_outbox o
           JOIN email_subscriptions s ON s.id = o.subscription_id
          WHERE o.channel = 'email' AND s.workspace_id = $1
            AND o.created_at >= now() - interval '30 days'`,
        [workspaceId],
      );
      return Number(rows?.[0]?.count ?? 0);
    } catch {
      return 0;
    }
  }
}

function toPlan(row: PlanEntity): Plan {
  const base = planByCode(row.code)?.limits ?? EMPTY_LIMITS;
  return {
    code: row.code,
    name: row.name,
    priceMonthly: row.priceMonthly,
    currency: row.currency,
    custom: row.custom,
    trialDays: row.trialDays ?? 0,
    active: row.active !== false,
    features: Array.isArray(row.features) ? row.features : [],
    limits: mergeLimits(base, row.limits),
  };
}

/** Catalog limits overlaid with saved overrides; an absent key keeps the base. */
function mergeLimits(base: PlanLimits, overrides?: Partial<PlanLimits> | null): PlanLimits {
  const merged = { ...base };
  if (!overrides) return merged;
  for (const key of LIMIT_KEYS) {
    if (key in overrides) merged[key] = overrides[key] ?? null;
  }
  return merged;
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null
    && 'code' in error && (error as { code?: unknown }).code === '23505';
}

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

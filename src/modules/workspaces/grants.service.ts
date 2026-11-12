import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { IsNull, LessThanOrEqual, Repository } from 'typeorm';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { WorkspaceGrantEntity } from '../../core/entities/workspace-grant.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { PERMISSION_KEYS } from '../auth/permissions';
import { AuditService } from '../audit/audit.service';

export interface GrantActor {
  id: number;
  username?: string;
  role?: string | null;
  workspaceId?: number | null;
}

export interface CreateGrantInput {
  role?: string;
  permissions?: string[];
  scopeAll?: boolean;
  expiresAt?: string;
}

const GRANT_ROLES = ['viewer', 'analyst', 'auditor', 'manager'] as const;
const MAX_DAYS = 365;

/**
 * One-time, time-boxed access to a tenant (ADR-0018).
 *
 * A grant is a bearer credential: the plaintext code exists only in the response that
 * created it. Everything else stores a SHA-256 hash, so a database dump cannot be used
 * to join a tenant. The grant carries the exact role, permission subset and deadline the
 * issuer chose, and it can be redeemed once by an existing account.
 */
@Injectable()
export class GrantsService {
  constructor(
    @InjectRepository(WorkspaceGrantEntity)
    private readonly repo: Repository<WorkspaceGrantEntity>,
    @InjectRepository(WorkspaceEntity)
    private readonly workspaces: Repository<WorkspaceEntity>,
    @InjectRepository(MembershipEntity)
    private readonly memberships: Repository<MembershipEntity>,
    private readonly audit: AuditService,
  ) {}

  async create(workspaceId: number, input: CreateGrantInput, actor: GrantActor) {
    await this.assertCanManage(workspaceId, actor);
    const workspace = await this.requireWorkspace(workspaceId);

    const role = String(input.role ?? 'viewer').trim().toLowerCase();
    if (!(GRANT_ROLES as readonly string[]).includes(role)) {
      throw new BadRequestException(`role must be one of: ${GRANT_ROLES.join(', ')}`);
    }

    const permissions = Array.isArray(input.permissions)
      ? [...new Set(input.permissions.filter((permission) => (PERMISSION_KEYS as readonly string[]).includes(permission)))]
      : [];

    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;
    if (!expiresAt || Number.isNaN(expiresAt.getTime())) {
      throw new BadRequestException('expiresAt must be an ISO date');
    }
    const days = (expiresAt.getTime() - Date.now()) / 86_400_000;
    if (days <= 0 || days > MAX_DAYS) {
      throw new BadRequestException(`expiresAt must be in the future and within ${MAX_DAYS} days`);
    }

    const code = randomBytes(18).toString('base64url');
    const saved = await this.repo.save(this.repo.create({
      workspaceId,
      codeHash: this.hash(code),
      role,
      permissions,
      scopeAll: input.scopeAll !== false,
      expiresAt,
      usedAt: null,
      usedBy: null,
      createdBy: actor.id,
      revokedAt: null,
    }));

    await this.audit.record({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username ?? 'console',
      action: 'grant.create',
      targetType: 'grant',
      targetId: saved.id,
      metadata: { role, permissions, expiresAt: expiresAt.toISOString() },
    });

    return {
      grant: this.view(saved),
      /** Returned exactly once. Only the hash is stored. */
      code,
      slug: workspace.slug,
    };
  }

  async list(workspaceId: number, actor: GrantActor) {
    await this.assertCanManage(workspaceId, actor);
    await this.purgeExpired(workspaceId);
    const rows = await this.repo.find({ where: { workspaceId }, order: { id: 'DESC' } });
    return rows.map((row) => this.view(row));
  }

  /**
   * An unused code past its deadline can never be redeemed again, so it is dead
   * weight in the department list: remove it instead of showing expired clutter.
   * A used code is history and stays, displayed as expired.
   */
  private async purgeExpired(workspaceId: number): Promise<void> {
    await this.repo.delete({
      workspaceId,
      usedAt: IsNull(),
      revokedAt: IsNull(),
      expiresAt: LessThanOrEqual(new Date()),
    });
  }

  async revoke(workspaceId: number, grantId: number, actor: GrantActor) {
    await this.assertCanManage(workspaceId, actor);
    const row = await this.repo.findOne({ where: { id: grantId, workspaceId } });
    if (!row) throw new NotFoundException(`grant #${grantId} not found`);
    if (row.revokedAt) return this.view(row);

    row.revokedAt = new Date();
    await this.repo.save(row);

    // A redeemed grant is the membership it created. Revoking it has to end that
    // access too, otherwise the code is dead but the person keeps the department.
    let membershipRevoked = false;
    if (row.usedBy) {
      const membership = await this.memberships.findOne({
        where: { userId: row.usedBy, workspaceId },
      });
      if (membership?.isActive) {
        membership.isActive = false;
        await this.memberships.save(membership);
        membershipRevoked = true;
      }
    }

    await this.audit.record({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username ?? 'console',
      action: 'grant.revoke',
      targetType: 'grant',
      targetId: grantId,
      metadata: { usedBy: row.usedBy, membershipRevoked },
    });
    return this.view(row);
  }

  /** Redeems a code for the authenticated account. One code, one person, one use. */
  async redeem(slug: string, code: string, actor: GrantActor) {
    const workspace = await this.workspaces.findOne({ where: { slug: String(slug ?? '').trim() } });
    if (!workspace) throw new NotFoundException('Unknown workspace identifier');
    if (workspace.status !== 'active') throw new BadRequestException('This workspace is not accepting access');

    const grant = await this.repo.findOne({
      where: { workspaceId: workspace.id, codeHash: this.hash(String(code ?? '').trim()) },
    });
    if (!grant) throw new BadRequestException('Invalid access code');
    if (grant.revokedAt) throw new BadRequestException('This access code was revoked');
    if (grant.usedAt) throw new BadRequestException('This access code was already used');
    if (grant.expiresAt.getTime() <= Date.now()) throw new BadRequestException('This access code expired');

    const existing = await this.memberships.findOne({
      where: { userId: actor.id, workspaceId: workspace.id },
    });
    if (existing) throw new ConflictException('This account is already a member of the workspace');

    const membership = await this.memberships.save(this.memberships.create({
      userId: actor.id,
      workspaceId: workspace.id,
      role: grant.role,
      permissions: grant.permissions ?? [],
      scopeAll: grant.scopeAll,
      isActive: true,
      expiresAt: grant.expiresAt,
    }));

    grant.usedAt = new Date();
    grant.usedBy = actor.id;
    await this.repo.save(grant);

    await this.audit.record({
      workspaceId: workspace.id,
      actorUserId: actor.id,
      actorUsername: actor.username ?? 'member',
      action: 'grant.redeem',
      targetType: 'membership',
      targetId: membership.id,
      metadata: { role: grant.role, expiresAt: grant.expiresAt.toISOString() },
    });

    return {
      workspaceId: workspace.id,
      workspaceName: workspace.name,
      slug: workspace.slug,
      role: membership.role,
      permissions: membership.permissions,
      scopeAll: membership.scopeAll,
      expiresAt: membership.expiresAt ? membership.expiresAt.toISOString() : null,
    };
  }

  private hash(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  private async requireWorkspace(workspaceId: number): Promise<WorkspaceEntity> {
    const workspace = await this.workspaces.findOne({ where: { id: workspaceId } });
    if (!workspace) throw new NotFoundException(`workspace #${workspaceId} not found`);
    return workspace;
  }

  private async assertCanManage(workspaceId: number, actor: GrantActor): Promise<void> {
    if (actor.role === 'admin') return;
    if (actor.workspaceId !== workspaceId) {
      throw new ForbiddenException('You can only manage access to your own workspace');
    }
    if (!['manager', 'owner'].includes(String(actor.role ?? ''))) {
      throw new ForbiddenException('Only a workspace manager can manage access');
    }
  }

  private view(row: WorkspaceGrantEntity) {
    return {
      id: row.id,
      workspaceId: row.workspaceId,
      role: row.role,
      permissions: row.permissions ?? [],
      scopeAll: row.scopeAll,
      expiresAt: row.expiresAt.toISOString(),
      usedAt: row.usedAt ? row.usedAt.toISOString() : null,
      usedBy: row.usedBy,
      revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

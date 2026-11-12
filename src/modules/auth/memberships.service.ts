import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, MoreThan, Repository } from 'typeorm';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { effectivePermissions } from './permissions';
import { EntitlementsService } from '../billing/entitlements.service';

export interface MembershipDirectoryRow extends MembershipSummary {
  /** False when the membership was suspended; expired rows keep isActive true. */
  isActive: boolean;
  /** Exactly what the row stores; an empty array means "follow the role preset". */
  storedPermissions: string[];
}

export interface MembershipSummary {
  workspaceId: number;
  workspaceName: string;
  workspaceStatus: 'active' | 'suspended' | 'archived';
  role: string;
  permissions: string[];
  scopeAll: boolean;
  /** Null for a permanent membership; an expired one is never resolved. */
  expiresAt: string | null;
}

/** Account shape used to resolve the active membership. */
export interface MembershipActor {
  id: number;
  role?: string | null;
  workspaceId?: number | null;
}

export interface ResolvedMembership {
  workspaceId: number;
  workspaceStatus: 'active' | 'suspended' | 'archived';
  role: string;
  permissions: string[];
  scopeAll: boolean;
}

/**
 * Department membership (ADR-0014).
 *
 * Resolution rules:
 * - a platform administrator (`users.role = 'admin'`) is not a member of any
 *   department and keeps the cross-department behaviour of ADR-0012;
 * - every other account acts inside exactly one membership per request: the
 *   department named by `X-Workspace-Id` when the account holds it, otherwise
 *   its home department, otherwise its first active membership;
 * - a header naming a department the account does not hold is ignored, so it can
 *   never widen access.
 */
@Injectable()
export class MembershipsService {
  constructor(
    @InjectRepository(MembershipEntity) private readonly repo: Repository<MembershipEntity>,
    @InjectRepository(WorkspaceEntity) private readonly workspaces: Repository<WorkspaceEntity>,
    private readonly entitlements: EntitlementsService,
  ) {}

  async forUser(userId: number): Promise<MembershipSummary[]> {
    const map = await this.forUsers([userId]);
    return map.get(userId) ?? [];
  }

  /** Batch form used by user listings, so a list never becomes N queries. */
  async forUsers(userIds: number[]): Promise<Map<number, MembershipSummary[]>> {
    const result = new Map<number, MembershipSummary[]>();
    if (!userIds.length) return result;
    const now = new Date();
    const rows = await this.repo.find({
      where: [
        { userId: In(userIds), isActive: true, expiresAt: IsNull() },
        { userId: In(userIds), isActive: true, expiresAt: MoreThan(now) },
      ],
      order: { workspaceId: 'ASC' },
    });
    if (!rows.length) return result;
    const workspaces = await this.workspaces.find({
      where: rows.map((row) => ({ id: row.workspaceId })),
      select: { id: true, name: true, status: true },
    });
    const names = new Map(workspaces.map((row) => [row.id, row.name]));
    const statuses = new Map(workspaces.map((row) => [row.id, row.status]));
    for (const row of rows) {
      const list = result.get(row.userId) ?? [];
      list.push({
        workspaceId: row.workspaceId,
        workspaceName: names.get(row.workspaceId) ?? `#${row.workspaceId}`,
        workspaceStatus: statuses.get(row.workspaceId) ?? 'active',
        role: row.role,
        permissions: effectivePermissions(row),
        scopeAll: row.scopeAll !== false,
        expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
      });
      result.set(row.userId, list);
    }
    return result;
  }

  /**
   * Every membership row for these accounts, including suspended and expired ones.
   * Only the platform user directory uses it; session resolution keeps using
   * `forUsers`, which filters to what can actually be acted in.
   */
  async allForUsers(userIds: number[]): Promise<Map<number, MembershipDirectoryRow[]>> {
    const result = new Map<number, MembershipDirectoryRow[]>();
    if (!userIds.length) return result;
    const rows = await this.repo.find({ where: { userId: In(userIds) }, order: { workspaceId: 'ASC' } });
    if (!rows.length) return result;
    const workspaces = await this.workspaces.find({
      where: rows.map((row) => ({ id: row.workspaceId })),
      select: { id: true, name: true, status: true },
    });
    const names = new Map(workspaces.map((row) => [row.id, row.name]));
    const statuses = new Map(workspaces.map((row) => [row.id, row.status]));
    for (const row of rows) {
      const list = result.get(row.userId) ?? [];
      list.push({
        workspaceId: row.workspaceId,
        workspaceName: names.get(row.workspaceId) ?? '#' + row.workspaceId,
        workspaceStatus: statuses.get(row.workspaceId) ?? 'active',
        role: row.role,
        permissions: effectivePermissions(row),
        scopeAll: row.scopeAll !== false,
        expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
        isActive: Boolean(row.isActive),
        storedPermissions: Array.isArray(row.permissions) ? row.permissions : [],
      });
      result.set(row.userId, list);
    }
    return result;
  }

  /** Raw membership rows, every status, for administration screens. */
  async rowsForUser(userId: number): Promise<MembershipEntity[]> {
    return this.repo.find({ where: { userId }, order: { workspaceId: 'ASC' } });
  }

  /** Every workspace the account has ever been linked to, active or not (reactivation). */
  async workspaceIdsForUser(userId: number): Promise<number[]> {
    const rows = await this.repo.find({ where: { userId }, select: { workspaceId: true } });
    return [...new Set(rows.map((row) => row.workspaceId))];
  }

  /** The membership a request acts under, or null when the account holds none. */
  async resolve(actor: MembershipActor, requestedWorkspaceId?: number | null): Promise<ResolvedMembership | null> {
    const memberships = await this.forUser(actor.id);
    if (!memberships.length) return null;
    const active = (requestedWorkspaceId
      ? memberships.find((row) => row.workspaceId === requestedWorkspaceId)
      : undefined)
      ?? memberships.find((row) => row.workspaceId === actor.workspaceId)
      ?? memberships[0];
    return {
      workspaceId: active.workspaceId,
      workspaceStatus: active.workspaceStatus,
      role: active.role,
      permissions: active.permissions,
      scopeAll: active.scopeAll,
    };
  }

  /** Active scope flag for one membership, or null when the account is not a member. */
  async scopeAllOf(userId: number, workspaceId: number): Promise<boolean | null> {
    const row = await this.repo.findOne({ where: { userId, workspaceId, isActive: true } });
    return row ? row.scopeAll !== false : null;
  }

  /** Active member ids of one department, used for department-scoped listings. */
  async userIdsInWorkspace(workspaceId: number): Promise<number[]> {
    const rows = await this.repo.find({
      where: { workspaceId, isActive: true },
      select: { userId: true },
    });
    return [...new Set(rows.map((row) => row.userId))];
  }

  /** Creates or updates one membership. Callers enforce who may do this. */
  async upsert(
    userId: number,
    workspaceId: number,
    patch: { role?: string; permissions?: string[]; scopeAll?: boolean; isActive?: boolean },
  ): Promise<MembershipEntity> {
    const workspace = await this.workspaces.findOne({ where: { id: workspaceId }, select: { id: true } });
    if (!workspace) throw new BadRequestException('Workspace not found');
    const existing = await this.repo.findOne({ where: { userId, workspaceId } });
    // A new member is a new seat; editing an existing one never adds a seat.
    if (!existing) await this.entitlements.assert(workspaceId, 'members');
    const row = existing ?? this.repo.create({ userId, workspaceId, role: 'viewer', permissions: [], scopeAll: true, isActive: true });
    if (patch.role !== undefined) row.role = patch.role;
    if (patch.permissions !== undefined) row.permissions = patch.permissions;
    if (patch.scopeAll !== undefined) row.scopeAll = patch.scopeAll;
    if (patch.isActive !== undefined) row.isActive = patch.isActive;
    return this.repo.save(row);
  }

  async remove(userId: number, workspaceId: number): Promise<void> {
    const row = await this.repo.findOne({ where: { userId, workspaceId } });
    if (!row) throw new NotFoundException('Membership not found');
    await this.repo.delete(row.id);
  }

  /** The department the account lands in when it opens the application. */
  async homeWorkspaceId(userId: number, fallback: number): Promise<number> {
    const first = await this.repo.findOne({ where: { userId, isActive: true }, order: { workspaceId: 'ASC' } });
    return first?.workspaceId ?? fallback;
  }
}

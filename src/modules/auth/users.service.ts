import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes, scryptSync } from 'node:crypto';
import { EntityManager, In, Repository } from 'typeorm';
import { AppConfig } from '../../config/configuration';
import { UserAssetScopeEntity } from '../../core/entities/user-asset-scope.entity';
import {
  TopologyScopeKind,
  UserTopologyScopeEntity,
} from '../../core/entities/user-topology-scope.entity';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { USER_ROLES, UserEntity } from '../../core/entities/user.entity';
import { MembershipSummary, MembershipsService } from './memberships.service';
import { DomainEvents } from '../../core/events/domain-events';
import { USER_CREATED, toUserEvent } from '../../core/events/operational-events';
import {
  effectivePermissions,
  hasPermission,
  isPermissionKey,
  PERMISSION_CATALOG,
  PermissionKey,
  ROLE_PRESETS,
} from './permissions';
import { ScopeViewer, UserScopeService } from './user-scope.service';
import { WorkspacesService } from '../workspaces/workspaces.service';

export interface TopologyScopeInput {
  kind: TopologyScopeKind;
  refId: number;
}

export interface ScopeInput {
  scopeAll?: boolean;
  assetIds?: number[];
  topology?: TopologyScopeInput[];
}

export interface ScopeView extends ScopeInput {
  scopeAll: boolean;
  assetIds: number[];
  topology: TopologyScopeInput[];
}

export interface CreateUserInput extends ScopeInput {
  username: string;
  password: string;
  displayName?: string;
  role?: string;
  mfaRequired?: boolean;
  permissions?: string[];
  workspaceId?: number | null;
}

export interface UpdateUserInput {
  displayName?: string;
  role?: string;
  isActive?: boolean;
  password?: string;
  mfaRequired?: boolean;
  permissions?: string[];
  workspaceId?: number | null;
}

export interface UserView {
  id: number;
  username: string;
  displayName: string;
  realm: string;
  role: string;
  isActive: boolean;
  mfaEnabled: boolean;
  mfaRequired: boolean;
  parentUserId: number | null;
  workspaceId: number | null;
  permissions: string[];
  scopeAll: boolean;
  /** Every active department this account can act in (ADR-0014). */
  memberships: MembershipSummary[];
  workspaceIds: number[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PermissionCatalogView {
  permissions: typeof PERMISSION_CATALOG;
  presets: Record<string, string[]>;
}

export type Actor = ScopeViewer & { permissions?: string[] };

function assertRole(role: unknown): asserts role is string {
  if (typeof role !== 'string' || !USER_ROLES.includes(role as (typeof USER_ROLES)[number])) {
    throw new BadRequestException(`Role must be one of: ${USER_ROLES.join(', ')}`);
  }
}

/**
 * Department roles a membership can carry. A department manager can grant the
 * read/write roles; appointing another manager stays a platform decision
 * (enforced in `assertGrantable`).
 */
const MEMBERSHIP_ROLES = ['viewer', 'analyst', 'auditor', 'manager'] as const;

function assertMembershipRole(role: unknown): asserts role is string {
  if (typeof role !== 'string' || !MEMBERSHIP_ROLES.includes(role as (typeof MEMBERSHIP_ROLES)[number])) {
    throw new BadRequestException(`Department role must be one of: ${MEMBERSHIP_ROLES.join(', ')}`);
  }
}

function cleanPermissions(raw: unknown): string[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new BadRequestException('permissions must be an array');
  const unique = [...new Set(raw.map((value) => String(value)))];
  const unknown = unique.filter((value) => !isPermissionKey(value));
  if (unknown.length) throw new BadRequestException(`Unknown permission: ${unknown.join(', ')}`);
  return unique as PermissionKey[];
}

function cleanIds(raw: unknown, label: string): number[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new BadRequestException(`${label} must be an array`);
  const ids = raw.map((value) => Number(value));
  if (ids.some((value) => !Number.isInteger(value) || value <= 0)) {
    throw new BadRequestException(`${label} must contain positive integer ids`);
  }
  return [...new Set(ids)];
}

function cleanTopology(raw: unknown): TopologyScopeInput[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) throw new BadRequestException('topology must be an array');
  const rows = raw.map((value) => {
    const kind = String((value as { kind?: unknown })?.kind ?? '');
    if (!['container', 'service', 'task'].includes(kind)) {
      throw new BadRequestException(`Unknown topology kind: ${kind}`);
    }
    const refId = Number((value as { refId?: unknown })?.refId);
    if (!Number.isInteger(refId) || refId <= 0) {
      throw new BadRequestException('topology refId must be a positive integer');
    }
    return { kind: kind as TopologyScopeKind, refId };
  });
  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = `${row.kind}:${row.refId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(UserEntity) private readonly repo: Repository<UserEntity>,
    private readonly config: ConfigService,
    private readonly events: DomainEvents,
    @InjectRepository(UserAssetScopeEntity) private readonly assetScopes: Repository<UserAssetScopeEntity>,
    @InjectRepository(UserTopologyScopeEntity) private readonly topologyScopes: Repository<UserTopologyScopeEntity>,
    private readonly scope: UserScopeService,
    private readonly workspaces: WorkspacesService,
    private readonly memberships: MembershipsService,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.repo.count();
    if (count > 0) return;
    const auth = this.config.get<AppConfig['auth']>('auth');
    const username = (auth?.adminUser || 'admin').trim() || 'admin';
    const password = auth?.adminPass || 'admin123';
    const salt = randomBytes(16).toString('hex');
    await this.repo.save(
      this.repo.create({
        username,
        passwordHash: `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`,
        displayName: 'Administrator',
        role: 'admin',
        isActive: true,
        parentUserId: null,
      }),
    );
    this.logger.warn(
      `Seeded default admin user "${username}". Change its password immediately (set ADMIN_USER/ADMIN_PASS env vars to override).`,
    );
  }

  private strip(user: UserEntity, memberships: MembershipSummary[] = []): UserView {
    // The home membership is the first one (ordered by department id). A
    // platform administrator has none and keeps the cross-department role.
    const home = memberships[0];
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      realm: user.realm || 'app',
      role: user.role === 'admin' ? 'admin' : (home?.role ?? user.role),
      isActive: user.isActive,
      mfaEnabled: Boolean(user.mfaEnabled),
      mfaRequired: Boolean(user.mfaRequired),
      parentUserId: user.parentUserId ?? null,
      workspaceId: home?.workspaceId ?? null,
      permissions: user.role === 'admin' ? ['*'] : (home?.permissions ?? []),
      scopeAll: user.role === 'admin' ? true : (home?.scopeAll ?? true),
      memberships,
      workspaceIds: memberships.map((row) => row.workspaceId),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private assertManager(actor: Actor): void {
    if (actor.role === 'admin' || hasPermission(actor, 'users:manage')) return;
    throw new ForbiddenException('User management requires the users:manage permission');
  }

  /**
   * A department manager governs the accounts that hold a membership in its own
   * department, plus its own sub-accounts. Platform administrators are managed by
   * the platform only.
   */
  private async assertCanManage(actor: Actor, target: UserEntity): Promise<void> {
    if (actor.role === 'admin') return;
    if (target.role === 'admin') {
      throw new ForbiddenException('Platform administrators are managed by the platform');
    }
    if (target.id === actor.id) return;
    if (target.parentUserId === actor.id) return;
    if (actor.workspaceId != null) {
      const rows = await this.memberships.forUser(target.id);
      if (rows.some((row) => row.workspaceId === actor.workspaceId)) return;
    }
    throw new ForbiddenException('This account is outside your department');
  }

  /**
   * A department administrator may grant only what it holds: permissions, scope
   * and role are capped by the actor, and every grant lands in the actor's own
   * department. Only a platform administrator can create an administrator.
   */
  private assertGrantable(
    actor: Actor,
    role: string,
    permissions: string[],
    scopeAll: boolean,
    workspaceId: number | null,
  ): void {
    if (actor.role === 'admin') return;
    if (role === 'admin') throw new ForbiddenException('Only an administrator can create administrators');
    if (role === 'manager' && (actor.workspaceId == null || workspaceId !== actor.workspaceId)) {
      throw new ForbiddenException('Only a platform administrator can appoint a manager of another department');
    }
    const actorPermissions = effectivePermissions(actor);
    const extra = permissions.filter((permission) => !actorPermissions.includes(permission));
    if (extra.length) {
      throw new ForbiddenException(`You cannot grant permissions you do not hold: ${extra.join(', ')}`);
    }
    if (scopeAll && actor.scopeAll === false) {
      throw new ForbiddenException('You cannot grant access to all assets');
    }
  }

  /**
   * The platform user directory: every account of every kind, with every
   * membership row (active, suspended or expired). Administrators only, because
   * it crosses department boundaries.
   */
  async directory(actor: Actor): Promise<UserView[]> {
    this.assertManager(actor);
    if (actor.role !== 'admin') {
      throw new ForbiddenException('The user directory is for platform administrators');
    }
    const users = await this.repo.find({ where: { realm: 'app' }, order: { id: 'ASC' } });
    const memberships = await this.memberships.allForUsers(users.map((user) => user.id));
    return users.map((user) => this.strip(user, memberships.get(user.id) ?? []));
  }

  async list(actor: Actor): Promise<UserView[]> {
    this.assertManager(actor);
    let rows: UserEntity[];
    if (actor.role === 'admin') {
      rows = await this.repo.find({ where: { realm: 'app' }, order: { id: 'ASC' } });
    } else if (actor.role === 'manager' && actor.workspaceId != null) {
      const ids = await this.memberships.userIdsInWorkspace(actor.workspaceId);
      rows = ids.length
        ? await this.repo.find({ where: { id: In(ids), realm: 'app' }, order: { id: 'ASC' } })
        : [];
    } else {
      rows = await this.repo.find({ where: { parentUserId: actor.id, realm: 'app' }, order: { id: 'ASC' } });
    }
    const memberships = await this.memberships.forUsers(rows.map((row) => row.id));
    return rows.map((user) => this.strip(user, memberships.get(user.id) ?? []));
  }

  catalog(): PermissionCatalogView {
    return { permissions: PERMISSION_CATALOG, presets: ROLE_PRESETS };
  }

  async findByUsername(username: string, realm: 'app' | 'console' = 'app'): Promise<UserEntity | null> {
    if (!username) return null;
    return this.repo.findOne({ where: { username, realm } });
  }

  async findActiveEntity(id: number): Promise<UserEntity | null> {
    const user = await this.repo.findOne({ where: { id } });
    if (!user || !user.isActive) return null;
    return user;
  }

  async findActive(id: number): Promise<UserView | null> {
    const user = await this.findActiveEntity(id);
    if (!user) return null;
    if (user.role === 'admin') return this.strip(user);
    return this.strip(user, await this.memberships.forUser(user.id));
  }

  async create(actor: Actor, input: CreateUserInput): Promise<UserView> {
    this.assertManager(actor);
    const username = (input.username || '').trim();
    if (!username) throw new BadRequestException('Username is required');
    if (!input.password || input.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }
    const role = input.role ?? 'viewer';
    assertRole(role);
    const parentUserId = actor.role === 'admin' ? null : actor.id;
    // An empty array means "follow the role preset", so an account created today
    // gains permissions added to its role later. Only explicit grants are frozen.
    const permissions = input.permissions === undefined
      ? []
      : cleanPermissions(input.permissions);
    const scopeAll = input.scopeAll !== undefined
      ? input.scopeAll === true
      : (input.assetIds === undefined && input.topology === undefined);
    const assetIds = cleanIds(input.assetIds, 'assetIds');
    const topology = cleanTopology(input.topology);
    await this.scope.assertTopologyNodesExist(topology);
    await this.scope.assertScopeSubset(actor, assetIds, topology);

    let workspaceId: number | null;
    if (role === 'admin') {
      workspaceId = null;
    } else if (actor.role === 'admin') {
      workspaceId = input.workspaceId ?? (actor.workspaceId ?? await this.workspaces.defaultId());
    } else {
      workspaceId = actor.workspaceId ?? await this.workspaces.defaultId();
    }
    if (workspaceId !== null && !(await this.workspaces.exists(workspaceId))) {
      throw new BadRequestException('Workspace not found');
    }
    this.assertGrantable(actor, role, permissions, scopeAll, workspaceId);

    const existing = await this.findByUsername(username);
    if (existing) throw new ConflictException('Username is already taken');
    const salt = randomBytes(16).toString('hex');
    const saved = await this.repo.manager.transaction(async (manager) => {
      const repo = manager.getRepository(UserEntity);
      const created = await repo.save(repo.create({
        username,
        passwordHash: `scrypt$${salt}$${scryptSync(input.password, salt, 64).toString('hex')}`,
        displayName: (input.displayName || '').trim(),
        // The user row carries the platform role only; the department role lives
        // on the membership.
        role: workspaceId === null ? 'admin' : 'member',
        isActive: true,
        mfaEnabled: false,
        mfaRequired: Boolean(input.mfaRequired),
        parentUserId,
      }));
      if (workspaceId !== null) {
        const membershipRepo = manager.getRepository(MembershipEntity);
        await membershipRepo.save(membershipRepo.create({
          userId: created.id,
          workspaceId,
          role,
          permissions,
          scopeAll,
          isActive: true,
        }));
      }
      await this.writeScopes(manager, created.id, { scopeAll, assetIds, topology }, workspaceId);
      // The event carries the role that actually applies, which is the
      // membership role for a department account.
      await this.events.emitDurable(
        USER_CREATED,
        toUserEvent({ ...created, role: workspaceId === null ? 'admin' : role }),
        manager,
      );
      return created;
    });
    return this.strip(saved, saved.role === 'admin' ? [] : await this.memberships.forUser(saved.id));
  }

  private async activeAdminCount(exceptId?: number): Promise<number> {
    const admins = await this.repo.find({ where: { role: 'admin', isActive: true } });
    return admins.filter((admin) => admin.id !== exceptId).length;
  }

  async update(actor: Actor, id: number, input: UpdateUserInput): Promise<UserView> {
    this.assertManager(actor);
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    await this.assertCanManage(actor, user);

    const memberships = user.role === 'admin' ? [] : await this.memberships.forUser(id);
    const home = memberships[0];
    if (input.displayName !== undefined) user.displayName = input.displayName.trim();

    if (input.role !== undefined && input.role !== (user.role === 'admin' ? 'admin' : home?.role)) {
      if (user.role === 'admin' && actor.role !== 'admin') {
        throw new ForbiddenException('Only an administrator can change roles');
      }
      if (actor.role !== 'admin') {
        // A department administrator promotes and demotes inside its own
        // department, but never its own account and never to a platform role.
        if (id === actor.id) throw new ForbiddenException('You cannot change your own role');
        assertMembershipRole(input.role);
        if (actor.workspaceId == null || (home?.workspaceId ?? null) !== actor.workspaceId) {
          throw new ForbiddenException('This account is outside your department');
        }
        const permissions = input.permissions === undefined ? [] : cleanPermissions(input.permissions);
        this.assertGrantable(actor, input.role, permissions, true, home.workspaceId);
        user.role = 'member';
        await this.memberships.upsert(id, home.workspaceId, {
          role: input.role,
          permissions,
          isActive: true,
        });
      } else {
        assertRole(input.role);
        if (input.role === 'admin') {
          const permissions = input.permissions === undefined ? [] : cleanPermissions(input.permissions);
          this.assertGrantable(actor, input.role, permissions, true, null);
          user.role = 'admin';
        } else {
          if (user.role === 'admin' && (await this.activeAdminCount(id)) < 1) {
            throw new BadRequestException('Cannot demote the last active admin');
          }
          const workspaceId = input.workspaceId ?? home?.workspaceId ?? actor.workspaceId ?? await this.workspaces.defaultId();
          if (!(await this.workspaces.exists(workspaceId))) {
            throw new BadRequestException('Workspace not found');
          }
          const permissions = input.permissions === undefined ? [] : cleanPermissions(input.permissions);
          this.assertGrantable(actor, input.role, permissions, true, workspaceId);
          user.role = 'member';
          await this.memberships.upsert(id, workspaceId, {
            role: input.role,
            permissions,
            isActive: true,
          });
        }
      }
    } else if (input.permissions !== undefined) {
      const permissions = cleanPermissions(input.permissions);
      this.assertGrantable(actor, home?.role ?? user.role, permissions, false, home?.workspaceId ?? null);
      if (!home) throw new BadRequestException('This account has no department membership to update');
      await this.memberships.upsert(id, home.workspaceId, { permissions });
    }

    if (input.isActive !== undefined) {
      if (user.role === 'admin' && input.isActive === false && (await this.activeAdminCount(id)) < 1) {
        throw new BadRequestException('Cannot deactivate the last active admin');
      }
      user.isActive = input.isActive;
      // `forUser` only returns active rows, so reactivation must walk every linked
      // workspace or the account comes back with no way to sign in.
      const workspaceIds = await this.memberships.workspaceIdsForUser(id);
      for (const workspaceId of workspaceIds) {
        await this.memberships.upsert(id, workspaceId, { isActive: input.isActive });
      }
    }
    if (input.mfaRequired !== undefined) user.mfaRequired = input.mfaRequired;
    if (input.password !== undefined) {
      if (input.password.length < 8) {
        throw new BadRequestException('Password must be at least 8 characters');
      }
      const salt = randomBytes(16).toString('hex');
      user.passwordHash = `scrypt$${salt}$${scryptSync(input.password, salt, 64).toString('hex')}`;
    }
    const saved = await this.repo.save(user);
    return this.strip(saved, saved.role === 'admin' ? [] : await this.memberships.forUser(saved.id));
  }

  async remove(actor: Actor, id: number, currentUserId: number): Promise<void> {
    if (id === currentUserId) {
      throw new BadRequestException('You cannot delete your own account');
    }
    this.assertManager(actor);
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    await this.assertCanManage(actor, user);
    if (user.role === 'admin' && (await this.activeAdminCount(id)) < 1) {
      throw new BadRequestException('Cannot remove the last active admin');
    }
    await this.repo.manager.transaction(async (manager) => {
      await manager.getRepository(UserAssetScopeEntity).delete({ userId: id });
      await manager.getRepository(UserTopologyScopeEntity).delete({ userId: id });
      await manager.getRepository(MembershipEntity).delete({ userId: id });
      await manager.getRepository(UserEntity).delete(id);
    });
  }

  async getScopes(actor: Actor, id: number, workspaceId?: number): Promise<ScopeView> {
    this.assertManager(actor);
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    await this.assertCanManage(actor, user);
    const target = workspaceId ?? (await this.memberships.forUser(id))[0]?.workspaceId ?? null;
    if (target !== null) this.assertDepartmentAccess(actor, target);
    const [assets, topology, membership] = await Promise.all([
      this.assetScopes.find({
        where: target !== null ? { userId: id, workspaceId: target } : { userId: id },
        order: { assetId: 'ASC' },
      }),
      this.topologyScopes.find({
        where: target !== null ? { userId: id, workspaceId: target } : { userId: id },
        order: { kind: 'ASC', refId: 'ASC' },
      }),
      target !== null ? this.memberships.scopeAllOf(id, target) : Promise.resolve(null),
    ]);
    return {
      scopeAll: membership ?? true,
      assetIds: assets.map((row) => row.assetId),
      topology: topology.map((row) => ({ kind: row.kind, refId: row.refId })),
    };
  }

  async setScopes(
    actor: Actor,
    id: number,
    input: ScopeInput,
    workspaceId?: number,
  ): Promise<ScopeView> {
    this.assertManager(actor);
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    await this.assertCanManage(actor, user);
    const target = workspaceId ?? (await this.memberships.forUser(id))[0]?.workspaceId ?? null;
    if (target !== null) this.assertDepartmentAccess(actor, target);
    const assetIds = cleanIds(input.assetIds, 'assetIds');
    const topology = cleanTopology(input.topology);
    const scopeAll = input.scopeAll === true;
    if (actor.role !== 'admin') {
      if (scopeAll && actor.scopeAll === false) {
        throw new ForbiddenException('You cannot grant access to all assets');
      }
      await this.scope.assertTopologyNodesExist(topology);
      await this.scope.assertScopeSubset(actor, assetIds, topology);
    } else {
      await this.scope.assertTopologyNodesExist(topology);
    }
    await this.repo.manager.transaction(async (manager) => {
      await this.writeScopes(manager, id, { scopeAll, assetIds, topology }, target);
    });
    if (target !== null) await this.memberships.upsert(id, target, { scopeAll });
    return this.getScopes(actor, id, workspaceId);
  }

  private assertDepartmentAccess(actor: Actor, workspaceId: number): void {
    if (actor.role === 'admin') return;
    if (actor.workspaceId === workspaceId) return;
    throw new ForbiddenException('This department is outside your membership');
  }

  /** Departments the account can act in. */
  async listMemberships(actor: Actor, id: number): Promise<MembershipSummary[]> {
    this.assertManager(actor);
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    await this.assertCanManage(actor, user);
    const rows = await this.memberships.forUser(id);
    return actor.role === 'admin'
      ? rows
      : rows.filter((row) => row.workspaceId === actor.workspaceId);
  }

  async addMembership(
    actor: Actor,
    id: number,
    input: { workspaceId: number; role?: string; permissions?: string[]; scopeAll?: boolean },
  ): Promise<MembershipSummary[]> {
    const user = await this.membershipTarget(actor, id);
    if (user.role === 'admin') {
      throw new BadRequestException('Platform administrators are not department members');
    }
    const workspaceId = Number(input.workspaceId);
    if (!Number.isInteger(workspaceId) || workspaceId <= 0) {
      throw new BadRequestException('workspaceId must be a positive integer');
    }
    if (actor.role !== 'admin' && workspaceId !== actor.workspaceId) {
      throw new ForbiddenException('You can only add members to your own department');
    }
    const role = input.role ?? 'viewer';
    assertMembershipRole(role);
    const permissions = input.permissions === undefined
      ? []
      : cleanPermissions(input.permissions);
    const scopeAll = input.scopeAll !== false;
    this.assertGrantable(actor, role, permissions, scopeAll, workspaceId);
    await this.memberships.upsert(id, workspaceId, { role, permissions, scopeAll, isActive: true });
    return this.listMemberships(actor, id);
  }

  async updateMembership(
    actor: Actor,
    id: number,
    workspaceId: number,
    input: { role?: string; permissions?: string[]; scopeAll?: boolean; isActive?: boolean },
  ): Promise<MembershipSummary[]> {
    const user = await this.membershipTarget(actor, id);
    // Administration works on the stored row: a suspended membership must still be
    // editable, and `forUser` deliberately hides suspended and expired rows.
    const rows = await this.memberships.rowsForUser(id);
    const target = rows.find((row) => row.workspaceId === workspaceId);
    if (!target) throw new NotFoundException('Membership not found');
    if (actor.role !== 'admin' && workspaceId !== actor.workspaceId) {
      throw new ForbiddenException('You can only change memberships in your own department');
    }
    const role = input.role ?? target.role;
    assertMembershipRole(role);
    const permissions = input.permissions === undefined
      ? (Array.isArray(target.permissions) ? target.permissions : [])
      : cleanPermissions(input.permissions);
    const scopeAll = input.scopeAll ?? target.scopeAll;
    this.assertGrantable(actor, role, permissions, scopeAll, workspaceId);
    const activeRows = rows.filter((row) => row.isActive);
    // Only a transition away from active can strand the account; editing a
    // membership that is already suspended must stay possible.
    if (input.isActive === false && target.isActive !== false && activeRows.length < 2) {
      throw new BadRequestException('An account needs at least one active department membership');
    }
    await this.memberships.upsert(id, workspaceId, {
      role,
      permissions,
      scopeAll,
      ...(input.isActive === undefined ? {} : { isActive: input.isActive }),
    });
    return this.listMemberships(actor, id);
  }

  async removeMembership(actor: Actor, id: number, workspaceId: number): Promise<void> {
    const user = await this.membershipTarget(actor, id);
    if (actor.role !== 'admin' && workspaceId !== actor.workspaceId) {
      throw new ForbiddenException('You can only remove memberships from your own department');
    }
    const rows = await this.memberships.rowsForUser(id);
    if (!rows.some((row) => row.workspaceId === workspaceId)) {
      throw new NotFoundException('Membership not found');
    }
    if (rows.length < 2) {
      throw new BadRequestException('An account needs at least one department membership');
    }
    await this.memberships.remove(id, workspaceId);
    await this.repo.manager.getRepository(UserAssetScopeEntity).delete({ userId: id, workspaceId });
    await this.repo.manager.getRepository(UserTopologyScopeEntity).delete({ userId: id, workspaceId });
  }

  private async membershipTarget(actor: Actor, id: number): Promise<UserEntity> {
    this.assertManager(actor);
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    await this.assertCanManage(actor, user);
    return user;
  }

  private async writeScopes(
    manager: EntityManager,
    userId: number,
    input: { scopeAll: boolean; assetIds: number[]; topology: TopologyScopeInput[] },
    workspaceId: number | null = null,
  ): Promise<void> {
    const assetRepo = manager.getRepository(UserAssetScopeEntity);
    const topologyRepo = manager.getRepository(UserTopologyScopeEntity);
    const narrow = workspaceId === null
      ? { userId }
      : { userId, workspaceId };
    await assetRepo.delete(narrow);
    await topologyRepo.delete(narrow);
    if (input.scopeAll) return;
    if (input.assetIds.length) {
      await assetRepo.save(input.assetIds.map((assetId) => assetRepo.create({ userId, assetId, workspaceId })));
    }
    if (input.topology.length) {
      await topologyRepo.save(input.topology.map((row) => topologyRepo.create({
        userId,
        workspaceId,
        kind: row.kind,
        refId: row.refId,
      })));
    }
  }
}

import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { In, Repository } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import {
  TOPOLOGY_SCOPE_KINDS,
  TopologyScopeKind,
  UserTopologyScopeEntity,
} from '../../core/entities/user-topology-scope.entity';
import { UserAssetScopeEntity } from '../../core/entities/user-asset-scope.entity';

export interface ScopeViewer {
  id: number;
  role?: string | null;
  scopeAll?: boolean | null;
  workspaceId?: number | null;
}

export interface ResolvedScope {
  all: boolean;
  assetIds: number[];
  topology: {
    containers: number[];
    services: number[];
    tasks: number[];
  };
}

/**
 * Resolves the assets an account may touch.
 *
 * Visibility is the union of:
 * - direct asset grants (`user_asset_scopes`),
 * - every asset under a granted container (through its services and tasks),
 * - every asset under a granted service (its own assets plus its tasks' assets),
 * - every asset under a granted task.
 *
 * Admin, and accounts flagged `scope_all`, bypass the filter.
 */
@Injectable()
export class UserScopeService {
  constructor(
    @InjectRepository(UserAssetScopeEntity) private readonly directAssets: Repository<UserAssetScopeEntity>,
    @InjectRepository(UserTopologyScopeEntity) private readonly topologyScopes: Repository<UserTopologyScopeEntity>,
    @InjectTenantRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    @InjectTenantRepository(ServiceEntity) private readonly services: Repository<ServiceEntity>,
    @InjectTenantRepository(TaskEntity) private readonly tasks: Repository<TaskEntity>,
    @InjectTenantRepository(ContainerEntity) private readonly containers: Repository<ContainerEntity>,
  ) {}

  isUnrestricted(viewer: ScopeViewer): boolean {
    return viewer.role === 'admin' || viewer.scopeAll !== false;
  }

  async resolve(viewer: ScopeViewer): Promise<ResolvedScope> {
    if (this.isUnrestricted(viewer)) {
      return { all: true, assetIds: [], topology: { containers: [], services: [], tasks: [] } };
    }

    const [directRows, topologyRows] = await Promise.all([
      this.directAssets.find({
        where: viewer.workspaceId ? { userId: viewer.id, workspaceId: viewer.workspaceId } : { userId: viewer.id },
      }),
      this.topologyScopes.find({
        where: viewer.workspaceId ? { userId: viewer.id, workspaceId: viewer.workspaceId } : { userId: viewer.id },
      }),
    ]);

    const containerIds = new Set<number>();
    const serviceIds = new Set<number>();
    const taskIds = new Set<number>();
    for (const row of topologyRows) {
      if (row.kind === 'container') containerIds.add(row.refId);
      else if (row.kind === 'service') serviceIds.add(row.refId);
      else if (row.kind === 'task') taskIds.add(row.refId);
    }

    if (containerIds.size) {
      const rows = await this.services.find({ where: { containerId: In([...containerIds]) } });
      for (const service of rows) serviceIds.add(service.id);
    }
    if (serviceIds.size) {
      const rows = await this.tasks.find({ where: { serviceId: In([...serviceIds]) } });
      for (const task of rows) taskIds.add(task.id);
    }

    const assetIds = new Set<number>();
    if (directRows.length) {
      const directIds = directRows.map((row) => row.assetId);
      const rows = await this.assets.find({
        where: viewer.workspaceId
          ? { id: In(directIds), workspaceId: viewer.workspaceId }
          : { id: In(directIds) },
        select: { id: true },
      });
      for (const asset of rows) assetIds.add(asset.id);
    }
    if (serviceIds.size || taskIds.size) {
      const where = [];
      if (serviceIds.size) where.push({ serviceId: In([...serviceIds]), ...(viewer.workspaceId ? { workspaceId: viewer.workspaceId } : {}) });
      if (taskIds.size) where.push({ taskId: In([...taskIds]), ...(viewer.workspaceId ? { workspaceId: viewer.workspaceId } : {}) });
      const rows = await this.assets.find({ where, select: { id: true } });
      for (const asset of rows) assetIds.add(asset.id);
    }

    return {
      all: false,
      assetIds: [...assetIds].sort((a, b) => a - b),
      topology: {
        containers: [...containerIds].sort((a, b) => a - b),
        services: [...serviceIds].sort((a, b) => a - b),
        tasks: [...taskIds].sort((a, b) => a - b),
      },
    };
  }

  /** Returns null when the account is unrestricted, otherwise the allowed ids. */
  async allowedAssetIds(viewer: ScopeViewer): Promise<number[] | null> {
    const scope = await this.resolve(viewer);
    return scope.all ? null : scope.assetIds;
  }

  async assertAsset(viewer: ScopeViewer, assetId: number): Promise<void> {
    const allowed = await this.allowedAssetIds(viewer);
    if (allowed === null) return;
    if (!allowed.includes(assetId)) {
      throw new ForbiddenException('This asset is outside the assets assigned to your account');
    }
  }

  /** Validates the ids a scope editor wants to store, against the actor's own scope. */
  async assertScopeSubset(
    viewer: ScopeViewer,
    assetIds: number[],
    topology: { kind: TopologyScopeKind; refId: number }[],
  ): Promise<void> {
    const actorScope = await this.resolve(viewer);
    if (actorScope.all) return;

    for (const assetId of assetIds) {
      if (!actorScope.assetIds.includes(assetId)) {
        throw new ForbiddenException(`Asset ${assetId} is outside the assets assigned to your account`);
      }
    }
    for (const ref of topology) {
      const scoped = await this.assetsUnder(ref.kind, ref.refId);
      for (const assetId of scoped) {
        if (!actorScope.assetIds.includes(assetId)) {
          throw new ForbiddenException(
            `The ${ref.kind} ${ref.refId} contains an asset outside the assets assigned to your account`,
          );
        }
      }
    }
  }

  async assertTopologyNodesExist(refs: { kind: string; refId: number }[]): Promise<void> {
    for (const ref of refs) {
      if (!TOPOLOGY_SCOPE_KINDS.includes(ref.kind as TopologyScopeKind)) {
        throw new NotFoundException(`Unknown topology kind: ${ref.kind}`);
      }
      const repo = ref.kind === 'container' ? this.containers : ref.kind === 'service' ? this.services : this.tasks;
      const exists = await repo.findOne({ where: { id: ref.refId } as never, select: { id: true } });
      if (!exists) throw new NotFoundException(`${ref.kind} ${ref.refId} not found`);
    }
  }

  private async assetsUnder(kind: TopologyScopeKind, refId: number): Promise<number[]> {
    if (kind === 'container') {
      const services = await this.services.find({ where: { containerId: refId }, select: { id: true } });
      const serviceIds = services.map((service) => service.id);
      if (!serviceIds.length) return [];
      const tasks = await this.tasks.find({ where: { serviceId: In(serviceIds) }, select: { id: true } });
      const rows = await this.assets.find({
        where: [
          { serviceId: In(serviceIds) },
          ...(tasks.length ? [{ taskId: In(tasks.map((task) => task.id)) }] : []),
        ],
        select: { id: true },
      });
      return rows.map((row) => row.id);
    }
    if (kind === 'service') {
      const tasks = await this.tasks.find({ where: { serviceId: refId }, select: { id: true } });
      const rows = await this.assets.find({
        where: [
          { serviceId: refId },
          ...(tasks.length ? [{ taskId: In(tasks.map((task) => task.id)) }] : []),
        ],
        select: { id: true },
      });
      return rows.map((row) => row.id);
    }
    const rows = await this.assets.find({ where: { taskId: refId }, select: { id: true } });
    return rows.map((row) => row.id);
  }

  /** Adds a direct grant without duplicating an existing row. */
  async addDirectAsset(userId: number, assetId: number, workspaceId?: number | null): Promise<void> {
    const scopeWorkspaceId = workspaceId ?? null;
    const existing = await this.directAssets.findOne({
      where: scopeWorkspaceId === null
        ? { userId, assetId }
        : { userId, assetId, workspaceId: scopeWorkspaceId },
    });
    if (!existing) {
      await this.directAssets.save(this.directAssets.create({ userId, assetId, workspaceId: scopeWorkspaceId }));
    }
  }
}

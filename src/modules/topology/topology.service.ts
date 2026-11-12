import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { EntityManager, In, Repository } from 'typeorm';
import { TenantDb } from '../../core/tenancy/tenant-repository';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopoEdgeEntity } from '../../core/entities/topo-edge.entity';
import { AssetWithAssessment, AssetsService } from '../assets/assets.service';
import { ScopeViewer, UserScopeService } from '../auth/user-scope.service';
import { AssetActivityService } from '../../core/asset-activity/asset-activity.service';

export interface TopologyAsset extends AssetWithAssessment {
  serviceId: number | null;
  taskId: number | null;
}

export interface TopologyTask extends TaskEntity {
  assets: AssetWithAssessment[];
}

export interface TopologyServiceItem extends ServiceEntity {
  assets: AssetWithAssessment[];
  tasks: TopologyTask[];
}

export interface TopologyTree {
  containers: (ContainerEntity & { services: TopologyServiceItem[] })[];
  unassigned: AssetWithAssessment[];
  edges: TopoEdgeEntity[];
}

@Injectable()
export class TopologyService {
  constructor(
    @InjectTenantRepository(ContainerEntity) private readonly containerRepo: Repository<ContainerEntity>,
    @InjectTenantRepository(ServiceEntity) private readonly serviceRepo: Repository<ServiceEntity>,
    @InjectTenantRepository(TaskEntity) private readonly taskRepo: Repository<TaskEntity>,
    @InjectTenantRepository(AssetEntity) private readonly assetRepo: Repository<AssetEntity>,
    @InjectTenantRepository(TopoEdgeEntity) private readonly edgeRepo: Repository<TopoEdgeEntity>,
    private readonly assets: AssetsService,
    private readonly tenantDb: TenantDb,
    private readonly activity: AssetActivityService,
    private readonly scope: UserScopeService,
  ) {}

  private async recordAssetPlacement(
    asset: AssetEntity,
    serviceId: number | null,
    taskId: number | null,
    reason: string,
    manager: EntityManager,
  ): Promise<void> {
    if (asset.serviceId === serviceId && asset.taskId === taskId) return;
    await this.activity.record({
      assetId: asset.id,
      assetName: asset.name,
      category: 'asset',
      action: 'asset.assignment.changed',
      outcome: 'success',
      details: {
        reason,
        from: { serviceId: asset.serviceId, taskId: asset.taskId },
        to: { serviceId, taskId },
      },
    }, manager);
  }

  async getTree(includeAssets = true, viewer?: ScopeViewer): Promise<TopologyTree> {
    const [allContainers, allServices, allTasks, assetsWithAssessment, edges] = await Promise.all([
      this.containerRepo.find({ order: { position: 'ASC', createdAt: 'ASC' } }),
      this.serviceRepo.find({ order: { position: 'ASC', createdAt: 'ASC' } }),
      this.taskRepo.find({ order: { position: 'ASC', createdAt: 'ASC' } }),
      includeAssets ? this.assets.listWithAssessment(viewer) : Promise.resolve([]),
      this.edgeRepo.find({ order: { createdAt: 'ASC' } }),
    ]);
    const workspaceId = viewer?.workspaceId ?? null;
    const containers = workspaceId == null ? allContainers : allContainers.filter((row) => row.workspaceId === workspaceId);
    const services = workspaceId == null ? allServices : allServices.filter((row) => row.workspaceId === workspaceId);
    const tasks = workspaceId == null ? allTasks : allTasks.filter((row) => row.workspaceId === workspaceId);

    let visibleContainers = containers;
    let visibleServices = services;
    let visibleTasks = tasks;
    let visibleEdges = edges;

    if (viewer) {
      const allowed = await this.scope.resolve(viewer);
      if (!allowed.all) {
        const visibleAssets = new Set(allowed.assetIds);
        const serviceIds = new Set<number>(allowed.topology.services);
        const taskIds = new Set<number>(allowed.topology.tasks);
        const containerIds = new Set<number>(allowed.topology.containers);

        for (const asset of assetsWithAssessment) {
          if (visibleAssets.has(asset.id)) {
            if (asset.taskId != null) taskIds.add(asset.taskId);
            if (asset.serviceId != null) serviceIds.add(asset.serviceId);
          }
        }
        for (const task of tasks) {
          if (taskIds.has(task.id)) serviceIds.add(task.serviceId);
          else if (serviceIds.has(task.serviceId)) taskIds.add(task.id);
        }
        for (const service of services) {
          if (serviceIds.has(service.id)) containerIds.add(service.containerId);
        }

        visibleServices = services.filter((service) => serviceIds.has(service.id));
        visibleTasks = tasks.filter((task) => taskIds.has(task.id));
        visibleContainers = containers.filter((container) => containerIds.has(container.id));
        const nodeExists = (kind: string, id: number) =>
          kind === 'container' ? containerIds.has(id)
            : kind === 'service' ? serviceIds.has(id)
              : taskIds.has(id);
        visibleEdges = edges.filter((edge) => nodeExists(edge.srcKind, edge.srcId) && nodeExists(edge.dstKind, edge.dstId));
      }
    }

    const sortAssets = (list: AssetWithAssessment[]) =>
      list.sort((a, b) => a.position - b.position || a.id - b.id);

    const byTask = new Map<number, AssetWithAssessment[]>();
    const byService = new Map<number, AssetWithAssessment[]>();
    const unassigned: AssetWithAssessment[] = [];
    for (const asset of assetsWithAssessment) {
      if (asset.taskId != null && visibleTasks.some((t) => t.id === asset.taskId)) {
        const bucket = byTask.get(asset.taskId) ?? [];
        bucket.push(asset);
        byTask.set(asset.taskId, bucket);
      } else if (asset.serviceId != null && visibleServices.some((s) => s.id === asset.serviceId)) {
        const bucket = byService.get(asset.serviceId) ?? [];
        bucket.push(asset);
        byService.set(asset.serviceId, bucket);
      } else {
        unassigned.push(asset);
      }
    }
    byTask.forEach(sortAssets);
    byService.forEach(sortAssets);
    unassigned.sort((a, b) => a.position - b.position || a.id - b.id);

    const tree: TopologyTree['containers'] = visibleContainers.map((container) => ({
      ...container,
      services: visibleServices
        .filter((service) => service.containerId === container.id)
        .map((service) => ({
          ...service,
          assets: byService.get(service.id) ?? [],
          tasks: visibleTasks
            .filter((task) => task.serviceId === service.id)
            .map((task) => ({ ...task, assets: byTask.get(task.id) ?? [] })),
        })),
    }));
    return { containers: tree, unassigned, edges: visibleEdges };
  }

  async createEdge(
    srcKind: string,
    srcId: number,
    dstKind: string,
    dstId: number,
    viewer?: ScopeViewer,
  ): Promise<TopoEdgeEntity> {
    if (srcKind === dstKind && srcId === dstId) {
      throw new BadRequestException('Cannot connect a node to itself');
    }
    await this.assertNodeExists(srcKind, srcId);
    await this.assertNodeExists(dstKind, dstId);
    if (viewer?.workspaceId != null) {
      const [srcWorkspace, dstWorkspace] = await Promise.all([
        this.nodeWorkspace(srcKind, srcId),
        this.nodeWorkspace(dstKind, dstId),
      ]);
      if (srcWorkspace !== viewer.workspaceId || dstWorkspace !== viewer.workspaceId) {
        throw new ForbiddenException('Both nodes must belong to the active workspace');
      }
    }
    const existing = await this.edgeRepo.findOne({ where: { srcKind, srcId, dstKind, dstId } });
    if (existing) {
      return existing;
    }
    return this.edgeRepo.save(this.edgeRepo.create({ srcKind, srcId, dstKind, dstId }));
  }

  async deleteEdge(id: number, viewer?: ScopeViewer): Promise<void> {
    const edge = await this.edgeRepo.findOne({ where: { id } });
    if (!edge) throw new NotFoundException(`Edge ${id} not found`);
    if (viewer?.workspaceId != null) {
      const [srcWorkspace, dstWorkspace] = await Promise.all([
        this.nodeWorkspace(edge.srcKind, edge.srcId),
        this.nodeWorkspace(edge.dstKind, edge.dstId),
      ]);
      if (srcWorkspace !== viewer.workspaceId || dstWorkspace !== viewer.workspaceId) {
        throw new ForbiddenException('This edge belongs to another workspace');
      }
    }
    await this.edgeRepo.delete({ id });
  }

  private async nodeWorkspace(kind: string, id: number): Promise<number | null> {
    if (kind === 'container') return (await this.containerRepo.findOne({ where: { id } }))?.workspaceId ?? null;
    if (kind === 'service') return (await this.serviceRepo.findOne({ where: { id } }))?.workspaceId ?? null;
    if (kind === 'task') return (await this.taskRepo.findOne({ where: { id } }))?.workspaceId ?? null;
    return null;
  }

  private async assertNodeExists(kind: string, id: number): Promise<void> {
    let found: unknown = null;
    if (kind === 'container') found = await this.containerRepo.findOne({ where: { id } });
    else if (kind === 'service') found = await this.serviceRepo.findOne({ where: { id } });
    else if (kind === 'task') found = await this.taskRepo.findOne({ where: { id } });
    else throw new BadRequestException(`Unknown node kind ${kind}`);
    if (!found) {
      throw new NotFoundException(`Node ${kind}/${id} not found`);
    }
  }

  /** Ensures a node is visible to the viewer's active workspace. */
  private assertNodeWorkspace(viewer: ScopeViewer | undefined, workspaceId: number | null | undefined, label: string): void {
    if (!viewer) return;
    if (viewer.workspaceId == null) {
      throw new BadRequestException(`Select a workspace before changing a ${label}`);
    }
    if (workspaceId !== viewer.workspaceId) {
      throw new ForbiddenException(`This ${label} belongs to another workspace`);
    }
  }

  private async deleteEdgesFor(kind: string, id: number, manager?: EntityManager): Promise<void> {
    const repo = manager ? manager.getRepository(TopoEdgeEntity) : this.edgeRepo;
    await repo
      .createQueryBuilder()
      .delete()
      .where('(src_kind = :kind AND src_id = :id) OR (dst_kind = :kind AND dst_id = :id)', { kind, id })
      .execute();
  }

  async createContainer(name: string, x?: number, y?: number, viewer?: ScopeViewer): Promise<ContainerEntity> {
    const trimmed = name.trim();
    if (!trimmed) {
      throw new BadRequestException('Container name is required');
    }
    if (viewer && viewer.workspaceId == null) {
      throw new BadRequestException('Select a workspace before creating a container');
    }
    const count = await this.containerRepo.count({ where: viewer?.workspaceId != null ? { workspaceId: viewer.workspaceId } : {} });
    return this.containerRepo.save(
      this.containerRepo.create({ name: trimmed, x: x ?? 80 + count * 500, y: y ?? 80, position: count, workspaceId: viewer?.workspaceId ?? null }),
    );
  }

  async orderContainers(ids: number[], viewer?: ScopeViewer): Promise<void> {
    if (viewer?.workspaceId != null) {
      const rows = await this.containerRepo.find({ where: { id: In(ids) } });
      if (rows.some((row) => row.workspaceId !== viewer.workspaceId)) {
        throw new ForbiddenException('A container belongs to another workspace');
      }
    }
    for (let i = 0; i < ids.length; i += 1) {
      await this.containerRepo.update({ id: ids[i] }, { position: i });
    }
  }

  async updateContainer(id: number, patch: { name?: string; x?: number; y?: number; width?: number; height?: number; displayScope?: 'self' | 'children' | 'descendants' }, viewer?: ScopeViewer): Promise<ContainerEntity> {
    const container = await this.containerRepo.findOne({ where: { id } });
    if (!container) {
      throw new NotFoundException(`Container ${id} not found`);
    }
    this.assertNodeWorkspace(viewer, container.workspaceId, 'container');
    if (patch.name !== undefined && patch.name.trim()) {
      container.name = patch.name.trim();
    }
    if (patch.x !== undefined) container.x = patch.x;
    if (patch.y !== undefined) container.y = patch.y;
    if (patch.width !== undefined) container.width = patch.width;
    if (patch.height !== undefined) container.height = patch.height;
    if (patch.displayScope !== undefined) container.displayScope = patch.displayScope;
    return this.containerRepo.save(container);
  }

  async deleteContainer(id: number, viewer?: ScopeViewer): Promise<void> {
    await this.tenantDb.transaction(async (manager) => {
      const containerRepo = manager.getRepository(ContainerEntity);
      const serviceRepo = manager.getRepository(ServiceEntity);
      const assetRepo = manager.getRepository(AssetEntity);
      const container = await containerRepo.findOne({ where: { id } });
      if (!container) throw new NotFoundException(`Container ${id} not found`);
      this.assertNodeWorkspace(viewer, container.workspaceId, 'container');
      const services = await serviceRepo.find({ where: { containerId: id } });
      const serviceIds = services.map((service) => service.id);
      const assets = serviceIds.length ? await assetRepo.find({ where: { serviceId: In(serviceIds) } }) : [];
      await this.deleteEdgesFor('container', id, manager);
      if (serviceIds.length) {
        await assetRepo.createQueryBuilder().update().set({ serviceId: null, taskId: null })
          .where('service_id IN (:...serviceIds)', { serviceIds }).execute();
      }
      const deleted = await containerRepo.delete({ id });
      if ((deleted.affected ?? 0) === 0) throw new NotFoundException(`Container ${id} not found`);
      for (const asset of assets) await this.recordAssetPlacement(asset, null, null, 'container_deleted', manager);
    });
  }

  async createService(containerId: number, name: string, x?: number, y?: number, viewer?: ScopeViewer): Promise<ServiceEntity> {
    const container = await this.containerRepo.findOne({ where: { id: containerId } });
    if (!container) {
      throw new NotFoundException(`Container ${containerId} not found`);
    }
    this.assertNodeWorkspace(viewer, container.workspaceId, 'container');
    const trimmed = name.trim();
    if (!trimmed) {
      throw new BadRequestException('Service name is required');
    }
    const count = await this.serviceRepo.count({ where: { containerId } });
    return this.serviceRepo.save(
      this.serviceRepo.create({
        containerId,
        name: trimmed,
        x: x ?? container.x + 40 + count * 380,
        y: y ?? container.y + 260,
        workspaceId: container.workspaceId,
      }),
    );
  }

  async updateService(
    id: number,
    patch: { name?: string; containerId?: number; x?: number; y?: number; width?: number; height?: number; displayScope?: 'self' | 'descendants' },
    viewer?: ScopeViewer,
  ): Promise<ServiceEntity> {
    const service = await this.serviceRepo.findOne({ where: { id } });
    if (!service) {
      throw new NotFoundException(`Service ${id} not found`);
    }
    this.assertNodeWorkspace(viewer, service.workspaceId, 'service');
    if (patch.containerId !== undefined) {
      return this.moveService(id, patch.containerId, viewer);
    }
    if (patch.name !== undefined && patch.name.trim()) {
      service.name = patch.name.trim();
    }
    if (patch.x !== undefined) service.x = patch.x;
    if (patch.y !== undefined) service.y = patch.y;
    if (patch.width !== undefined) service.width = patch.width;
    if (patch.height !== undefined) service.height = patch.height;
    if (patch.displayScope !== undefined) service.displayScope = patch.displayScope;
    return this.serviceRepo.save(service);
  }

  async moveService(id: number, containerId: number, viewer?: ScopeViewer): Promise<ServiceEntity> {
    const service = await this.serviceRepo.findOne({ where: { id } });
    if (!service) {
      throw new NotFoundException(`Service ${id} not found`);
    }
    this.assertNodeWorkspace(viewer, service.workspaceId, 'service');
    const container = await this.containerRepo.findOne({ where: { id: containerId } });
    if (!container) {
      throw new NotFoundException(`Container ${containerId} not found`);
    }
    this.assertNodeWorkspace(viewer, container.workspaceId, 'container');
    service.containerId = containerId;
    service.workspaceId = container.workspaceId;
    const count = await this.serviceRepo.count({ where: { containerId } });
    service.position = count;
    return this.serviceRepo.save(service);
  }

  async orderServices(containerId: number, serviceIds: number[], viewer?: ScopeViewer): Promise<void> {
    const container = await this.containerRepo.findOne({ where: { id: containerId } });
    if (!container) {
      throw new NotFoundException(`Container ${containerId} not found`);
    }
    this.assertNodeWorkspace(viewer, container.workspaceId, 'container');
    for (let i = 0; i < serviceIds.length; i += 1) {
      await this.serviceRepo.update({ id: serviceIds[i], containerId }, { position: i });
    }
  }

  async orderAssets(serviceId: number, assetIds: number[], viewer?: ScopeViewer): Promise<void> {
    const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    this.assertNodeWorkspace(viewer, service.workspaceId, 'service');
    for (let i = 0; i < assetIds.length; i += 1) {
      await this.assetRepo.update({ id: assetIds[i], serviceId }, { position: i });
    }
  }

  async deleteService(id: number, viewer?: ScopeViewer): Promise<void> {
    await this.tenantDb.transaction(async (manager) => {
      const serviceRepo = manager.getRepository(ServiceEntity);
      const assetRepo = manager.getRepository(AssetEntity);
      const service = await serviceRepo.findOne({ where: { id } });
      if (!service) throw new NotFoundException(`Service ${id} not found`);
      this.assertNodeWorkspace(viewer, service.workspaceId, 'service');
      const assets = await assetRepo.find({ where: { serviceId: id } });
      await this.deleteEdgesFor('service', id, manager);
      await assetRepo.createQueryBuilder().update().set({ serviceId: null, taskId: null }).where('service_id = :id', { id }).execute();
      await serviceRepo.delete({ id });
      for (const asset of assets) await this.recordAssetPlacement(asset, null, null, 'service_deleted', manager);
    });
  }

  async createTask(serviceId: number, name: string, x?: number, y?: number, viewer?: ScopeViewer): Promise<TaskEntity> {
    const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    this.assertNodeWorkspace(viewer, service.workspaceId, 'service');
    const trimmed = name.trim();
    if (!trimmed) {
      throw new BadRequestException('Task name is required');
    }
    const count = await this.taskRepo.count({ where: { serviceId } });
    return this.taskRepo.save(
      this.taskRepo.create({
        serviceId,
        name: trimmed,
        x: x ?? service.x - 120 + count * 300,
        y: y ?? service.y + 230,
        workspaceId: service.workspaceId,
      }),
    );
  }

  async updateTask(
    id: number,
    patch: { name?: string; serviceId?: number; x?: number; y?: number; width?: number; height?: number },
    viewer?: ScopeViewer,
  ): Promise<TaskEntity> {
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    this.assertNodeWorkspace(viewer, task.workspaceId, 'task');
    if (patch.serviceId !== undefined) {
      return this.moveTask(id, patch.serviceId, viewer);
    }
    if (patch.name !== undefined && patch.name.trim()) {
      task.name = patch.name.trim();
    }
    if (patch.x !== undefined) task.x = patch.x;
    if (patch.y !== undefined) task.y = patch.y;
    if (patch.width !== undefined) task.width = patch.width;
    if (patch.height !== undefined) task.height = patch.height;
    return this.taskRepo.save(task);
  }

  async moveTask(id: number, serviceId: number, viewer?: ScopeViewer): Promise<TaskEntity> {
    return this.tenantDb.transaction(async (manager) => {
      const taskRepo = manager.getRepository(TaskEntity);
      const serviceRepo = manager.getRepository(ServiceEntity);
      const assetRepo = manager.getRepository(AssetEntity);
      const task = await taskRepo.findOne({ where: { id } });
      if (!task) throw new NotFoundException(`Task ${id} not found`);
      this.assertNodeWorkspace(viewer, task.workspaceId, 'task');
      const targetService = await serviceRepo.findOne({ where: { id: serviceId } });
      if (!targetService) throw new NotFoundException(`Service ${serviceId} not found`);
      this.assertNodeWorkspace(viewer, targetService.workspaceId, 'service');
      const assets = await assetRepo.find({ where: { taskId: id } });
      task.serviceId = serviceId;
      task.workspaceId = targetService.workspaceId;
      await assetRepo.update({ taskId: id }, { serviceId });
      const count = await taskRepo.count({ where: { serviceId } });
      task.position = count;
      const saved = await taskRepo.save(task);
      for (const asset of assets) await this.recordAssetPlacement(asset, serviceId, id, 'task_moved', manager);
      return saved;
    });
  }

  async deleteTask(id: number, viewer?: ScopeViewer): Promise<void> {
    await this.tenantDb.transaction(async (manager) => {
      const taskRepo = manager.getRepository(TaskEntity);
      const assetRepo = manager.getRepository(AssetEntity);
      const task = await taskRepo.findOne({ where: { id } });
      if (!task) throw new NotFoundException(`Task ${id} not found`);
      this.assertNodeWorkspace(viewer, task.workspaceId, 'task');
      const assets = await assetRepo.find({ where: { taskId: id } });
      await this.deleteEdgesFor('task', id, manager);
      await assetRepo.createQueryBuilder().update().set({ taskId: null }).where('task_id = :id', { id }).execute();
      await taskRepo.delete({ id });
      for (const asset of assets) await this.recordAssetPlacement(asset, asset.serviceId, null, 'task_deleted', manager);
    });
  }

  async orderTasks(serviceId: number, taskIds: number[], viewer?: ScopeViewer): Promise<void> {
    const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    this.assertNodeWorkspace(viewer, service.workspaceId, 'service');
    for (let i = 0; i < taskIds.length; i += 1) {
      await this.taskRepo.update({ id: taskIds[i], serviceId }, { position: i });
    }
  }

  async orderTaskAssets(taskId: number, assetIds: number[], viewer?: ScopeViewer): Promise<void> {
    const task = await this.taskRepo.findOne({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException(`Task ${taskId} not found`);
    }
    this.assertNodeWorkspace(viewer, task.workspaceId, 'task');
    for (let i = 0; i < assetIds.length; i += 1) {
      await this.assetRepo.update({ id: assetIds[i], taskId }, { position: i });
    }
  }

  async assignAsset(
    assetId: number,
    serviceId: number | null,
    taskId: number | null,
    viewer?: ScopeViewer,
  ): Promise<void> {
    await this.tenantDb.transaction(async (manager) => {
      const taskRepo = manager.getRepository(TaskEntity);
      const serviceRepo = manager.getRepository(ServiceEntity);
      const assetRepo = manager.getRepository(AssetEntity);
      if (taskId != null) {
        const task = await taskRepo.findOne({ where: { id: taskId } });
        if (!task) throw new NotFoundException(`Task ${taskId} not found`);
        this.assertNodeWorkspace(viewer, task.workspaceId, 'task');
        serviceId = task.serviceId;
      } else if (serviceId != null) {
        const service = await serviceRepo.findOne({ where: { id: serviceId } });
        if (!service) throw new NotFoundException(`Service ${serviceId} not found`);
        this.assertNodeWorkspace(viewer, service.workspaceId, 'service');
      }
      const asset = await assetRepo.findOne({ where: { id: assetId } });
      if (!asset) throw new NotFoundException(`Asset ${assetId} not found`);
      if (viewer && viewer.workspaceId != null && asset.workspaceId !== viewer.workspaceId) {
        throw new ForbiddenException('This asset belongs to another workspace');
      }
      if (asset.serviceId === serviceId && asset.taskId === taskId) return;
      await assetRepo.update({ id: assetId }, { serviceId, taskId });
      await this.recordAssetPlacement(asset, serviceId, taskId, 'assigned', manager);
    });
  }
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopoEdgeEntity } from '../../core/entities/topo-edge.entity';
import { AssetWithAssessment, AssetsService } from '../assets/assets.service';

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
    @InjectRepository(ContainerEntity) private readonly containerRepo: Repository<ContainerEntity>,
    @InjectRepository(ServiceEntity) private readonly serviceRepo: Repository<ServiceEntity>,
    @InjectRepository(TaskEntity) private readonly taskRepo: Repository<TaskEntity>,
    @InjectRepository(AssetEntity) private readonly assetRepo: Repository<AssetEntity>,
    @InjectRepository(TopoEdgeEntity) private readonly edgeRepo: Repository<TopoEdgeEntity>,
    private readonly assets: AssetsService,
  ) {}

  async getTree(): Promise<TopologyTree> {
    const [containers, services, tasks, assetsWithAssessment, edges] = await Promise.all([
      this.containerRepo.find({ order: { position: 'ASC', createdAt: 'ASC' } }),
      this.serviceRepo.find({ order: { position: 'ASC', createdAt: 'ASC' } }),
      this.taskRepo.find({ order: { position: 'ASC', createdAt: 'ASC' } }),
      this.assets.listWithAssessment(),
      this.edgeRepo.find({ order: { createdAt: 'ASC' } }),
    ]);

    const sortAssets = (list: AssetWithAssessment[]) =>
      list.sort((a, b) => a.position - b.position || a.id - b.id);

    const byTask = new Map<number, AssetWithAssessment[]>();
    const byService = new Map<number, AssetWithAssessment[]>();
    const unassigned: AssetWithAssessment[] = [];
    for (const asset of assetsWithAssessment) {
      if (asset.taskId != null && tasks.some((t) => t.id === asset.taskId)) {
        const bucket = byTask.get(asset.taskId) ?? [];
        bucket.push(asset);
        byTask.set(asset.taskId, bucket);
      } else if (asset.serviceId != null && services.some((s) => s.id === asset.serviceId)) {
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

    const tree: TopologyTree['containers'] = containers.map((container) => ({
      ...container,
      services: services
        .filter((service) => service.containerId === container.id)
        .map((service) => ({
          ...service,
          assets: byService.get(service.id) ?? [],
          tasks: tasks
            .filter((task) => task.serviceId === service.id)
            .map((task) => ({ ...task, assets: byTask.get(task.id) ?? [] })),
        })),
    }));
    return { containers: tree, unassigned, edges };
  }

  async createEdge(
    srcKind: string,
    srcId: number,
    dstKind: string,
    dstId: number,
  ): Promise<TopoEdgeEntity> {
    if (srcKind === dstKind && srcId === dstId) {
      throw new BadRequestException('Cannot connect a node to itself');
    }
    await this.assertNodeExists(srcKind, srcId);
    await this.assertNodeExists(dstKind, dstId);
    const existing = await this.edgeRepo.findOne({ where: { srcKind, srcId, dstKind, dstId } });
    if (existing) {
      return existing;
    }
    return this.edgeRepo.save(this.edgeRepo.create({ srcKind, srcId, dstKind, dstId }));
  }

  async deleteEdge(id: number): Promise<void> {
    const result = await this.edgeRepo.delete({ id });
    if ((result.affected ?? 0) === 0) {
      throw new NotFoundException(`Edge ${id} not found`);
    }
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

  private async deleteEdgesFor(kind: string, id: number): Promise<void> {
    await this.edgeRepo
      .createQueryBuilder()
      .delete()
      .where('(src_kind = :kind AND src_id = :id) OR (dst_kind = :kind AND dst_id = :id)', { kind, id })
      .execute();
  }

  async createContainer(name: string): Promise<ContainerEntity> {
    const trimmed = name.trim();
    if (!trimmed) {
      throw new BadRequestException('Container name is required');
    }
    const count = await this.containerRepo.count();
    return this.containerRepo.save(
      this.containerRepo.create({ name: trimmed, x: 80 + count * 500, y: 80, position: count }),
    );
  }

  async orderContainers(ids: number[]): Promise<void> {
    for (let i = 0; i < ids.length; i += 1) {
      await this.containerRepo.update({ id: ids[i] }, { position: i });
    }
  }

  async updateContainer(id: number, patch: { name?: string; x?: number; y?: number }): Promise<ContainerEntity> {
    const container = await this.containerRepo.findOne({ where: { id } });
    if (!container) {
      throw new NotFoundException(`Container ${id} not found`);
    }
    if (patch.name !== undefined && patch.name.trim()) {
      container.name = patch.name.trim();
    }
    if (patch.x !== undefined) container.x = patch.x;
    if (patch.y !== undefined) container.y = patch.y;
    return this.containerRepo.save(container);
  }

  async deleteContainer(id: number): Promise<void> {
    const result = await this.containerRepo.delete({ id });
    if ((result.affected ?? 0) === 0) {
      throw new NotFoundException(`Container ${id} not found`);
    }
    await this.deleteEdgesFor('container', id);
    await this.assetRepo
      .createQueryBuilder()
      .update()
      .set({ serviceId: null, taskId: null })
      .where('service_id IN (SELECT id FROM services WHERE container_id = :id)', { id })
      .execute();
  }

  async createService(containerId: number, name: string): Promise<ServiceEntity> {
    const container = await this.containerRepo.findOne({ where: { id: containerId } });
    if (!container) {
      throw new NotFoundException(`Container ${containerId} not found`);
    }
    const trimmed = name.trim();
    if (!trimmed) {
      throw new BadRequestException('Service name is required');
    }
    const count = await this.serviceRepo.count({ where: { containerId } });
    return this.serviceRepo.save(
      this.serviceRepo.create({
        containerId,
        name: trimmed,
        x: container.x + 40 + count * 380,
        y: container.y + 260,
      }),
    );
  }

  async updateService(
    id: number,
    patch: { name?: string; containerId?: number; x?: number; y?: number },
  ): Promise<ServiceEntity> {
    const service = await this.serviceRepo.findOne({ where: { id } });
    if (!service) {
      throw new NotFoundException(`Service ${id} not found`);
    }
    if (patch.containerId !== undefined) {
      return this.moveService(id, patch.containerId);
    }
    if (patch.name !== undefined && patch.name.trim()) {
      service.name = patch.name.trim();
    }
    if (patch.x !== undefined) service.x = patch.x;
    if (patch.y !== undefined) service.y = patch.y;
    return this.serviceRepo.save(service);
  }

  async moveService(id: number, containerId: number): Promise<ServiceEntity> {
    const service = await this.serviceRepo.findOne({ where: { id } });
    if (!service) {
      throw new NotFoundException(`Service ${id} not found`);
    }
    const container = await this.containerRepo.findOne({ where: { id: containerId } });
    if (!container) {
      throw new NotFoundException(`Container ${containerId} not found`);
    }
    service.containerId = containerId;
    const count = await this.serviceRepo.count({ where: { containerId } });
    service.position = count;
    return this.serviceRepo.save(service);
  }

  async orderServices(containerId: number, serviceIds: number[]): Promise<void> {
    const container = await this.containerRepo.findOne({ where: { id: containerId } });
    if (!container) {
      throw new NotFoundException(`Container ${containerId} not found`);
    }
    for (let i = 0; i < serviceIds.length; i += 1) {
      await this.serviceRepo.update({ id: serviceIds[i], containerId }, { position: i });
    }
  }

  async orderAssets(serviceId: number, assetIds: number[]): Promise<void> {
    const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    for (let i = 0; i < assetIds.length; i += 1) {
      await this.assetRepo.update({ id: assetIds[i], serviceId }, { position: i });
    }
  }

  async deleteService(id: number): Promise<void> {
    const result = await this.serviceRepo.delete({ id });
    if ((result.affected ?? 0) === 0) {
      throw new NotFoundException(`Service ${id} not found`);
    }
    await this.deleteEdgesFor('service', id);
    await this.assetRepo
      .createQueryBuilder()
      .update()
      .set({ serviceId: null, taskId: null })
      .where('service_id = :id', { id })
      .execute();
  }

  async createTask(serviceId: number, name: string): Promise<TaskEntity> {
    const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    const trimmed = name.trim();
    if (!trimmed) {
      throw new BadRequestException('Task name is required');
    }
    const count = await this.taskRepo.count({ where: { serviceId } });
    return this.taskRepo.save(
      this.taskRepo.create({
        serviceId,
        name: trimmed,
        x: service.x - 120 + count * 300,
        y: service.y + 230,
      }),
    );
  }

  async updateTask(
    id: number,
    patch: { name?: string; serviceId?: number; x?: number; y?: number },
  ): Promise<TaskEntity> {
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    if (patch.serviceId !== undefined) {
      return this.moveTask(id, patch.serviceId);
    }
    if (patch.name !== undefined && patch.name.trim()) {
      task.name = patch.name.trim();
    }
    if (patch.x !== undefined) task.x = patch.x;
    if (patch.y !== undefined) task.y = patch.y;
    return this.taskRepo.save(task);
  }

  async moveTask(id: number, serviceId: number): Promise<TaskEntity> {
    const task = await this.taskRepo.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    task.serviceId = serviceId;
    await this.assetRepo.update({ taskId: id }, { serviceId });
    const count = await this.taskRepo.count({ where: { serviceId } });
    task.position = count;
    return this.taskRepo.save(task);
  }

  async deleteTask(id: number): Promise<void> {
    const result = await this.taskRepo.delete({ id });
    if ((result.affected ?? 0) === 0) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    await this.deleteEdgesFor('task', id);
    await this.assetRepo
      .createQueryBuilder()
      .update()
      .set({ taskId: null })
      .where('task_id = :id', { id })
      .execute();
  }

  async orderTasks(serviceId: number, taskIds: number[]): Promise<void> {
    const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new NotFoundException(`Service ${serviceId} not found`);
    }
    for (let i = 0; i < taskIds.length; i += 1) {
      await this.taskRepo.update({ id: taskIds[i], serviceId }, { position: i });
    }
  }

  async orderTaskAssets(taskId: number, assetIds: number[]): Promise<void> {
    const task = await this.taskRepo.findOne({ where: { id: taskId } });
    if (!task) {
      throw new NotFoundException(`Task ${taskId} not found`);
    }
    for (let i = 0; i < assetIds.length; i += 1) {
      await this.assetRepo.update({ id: assetIds[i], taskId }, { position: i });
    }
  }

  async assignAsset(assetId: number, serviceId: number | null, taskId: number | null): Promise<void> {
    if (taskId != null) {
      const task = await this.taskRepo.findOne({ where: { id: taskId } });
      if (!task) {
        throw new NotFoundException(`Task ${taskId} not found`);
      }
      serviceId = task.serviceId;
    } else if (serviceId != null) {
      const service = await this.serviceRepo.findOne({ where: { id: serviceId } });
      if (!service) {
        throw new NotFoundException(`Service ${serviceId} not found`);
      }
    }
    const result = await this.assetRepo.update({ id: assetId }, { serviceId, taskId });
    if ((result.affected ?? 0) === 0) {
      throw new NotFoundException(`Asset ${assetId} not found`);
    }
  }
}
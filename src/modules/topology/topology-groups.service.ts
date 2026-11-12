import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository, TenantDb } from '../../core/tenancy/tenant-repository';
import { EntityManager, Repository } from 'typeorm';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopologyCanvasItemEntity } from '../../core/entities/topology-canvas-item.entity';
import { TopologyCanvasGroupEntity } from './topology-canvas-group.entity';
import { CreateTopologyGroupDto, TopologyGroupMemberKind, TransformTopologyGroupDto, UpdateTopologyGroupDto } from './topology-groups.dto';

type GroupMemberRef = { kind: TopologyGroupMemberKind; id: number };

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

@Injectable()
export class TopologyGroupsService {
  constructor(
    @InjectTenantRepository(TopologyCanvasGroupEntity) private readonly groups: Repository<TopologyCanvasGroupEntity>,
    private readonly tenantDb: TenantDb,
  ) {}

  list(workspaceId?: number | null): Promise<TopologyCanvasGroupEntity[]> {
    return this.groups.find({ where: workspaceId != null ? { workspaceId } : {}, order: { id: 'ASC' } });
  }

  async create(dto: CreateTopologyGroupDto, workspaceId?: number | null): Promise<TopologyCanvasGroupEntity> {
    if (workspaceId == null) throw new BadRequestException('Select a workspace before creating a group');
    const refs = deduplicateRefs(dto.members);
    if (refs.length < 2) throw new BadRequestException('A group requires at least two different elements');
    return this.tenantDb.transaction(async (manager) => {
      for (const ref of refs) {
        const repo = this.repositoryFor(ref.kind, manager);
        const item = await repo.findOneBy({ id: ref.id } as never) as { groupId?: number | null; workspaceId?: number | null } | null;
        if (!item) throw new NotFoundException(`Cannot group missing ${ref.kind} ${ref.id}`);
        if (item.groupId != null) throw new ConflictException(`Ungroup ${ref.kind} ${ref.id} before creating another group`);
        if (item.workspaceId !== workspaceId) throw new ForbiddenException(`${ref.kind} ${ref.id} belongs to another workspace`);
      }
      const groupRepo = manager.getRepository(TopologyCanvasGroupEntity);
      const group = await groupRepo.save(groupRepo.create({ name: dto.name.trim(), workspaceId }));
      for (const ref of refs) {
        const repo = this.repositoryFor(ref.kind, manager);
        await repo.update({ id: ref.id } as never, { groupId: group.id } as never);
      }
      return group;
    });
  }

  async update(id: number, dto: UpdateTopologyGroupDto, workspaceId?: number | null): Promise<TopologyCanvasGroupEntity> {
    const group = await this.groups.findOneBy(workspaceId != null ? { id, workspaceId } : { id });
    if (!group) throw new NotFoundException(`Canvas group ${id} not found`);
    if (dto.name !== undefined) group.name = dto.name.trim();
    return this.groups.save(group);
  }

  async remove(id: number, workspaceId?: number | null): Promise<void> {
    await this.tenantDb.transaction(async (manager) => {
      const groupRepo = manager.getRepository(TopologyCanvasGroupEntity);
      const group = await groupRepo.findOneBy(workspaceId != null ? { id, workspaceId } : { id });
      if (!group) throw new NotFoundException(`Canvas group ${id} not found`);
      for (const kind of ['container', 'service', 'task', 'canvas-item'] as const) {
        await this.repositoryFor(kind, manager).update({ groupId: id } as never, { groupId: null } as never);
      }
      await groupRepo.delete({ id });
    });
  }

  async transform(id: number, dto: TransformTopologyGroupDto, workspaceId?: number | null): Promise<{ moved: number; scale: number }> {
    const deltaX = dto.deltaX ?? 0;
    const deltaY = dto.deltaY ?? 0;
    const scale = dto.scale ?? 1;
    if (deltaX === 0 && deltaY === 0 && scale === 1) throw new BadRequestException('Group transform is empty');
    return this.tenantDb.transaction(async (manager) => {
      const group = await manager.getRepository(TopologyCanvasGroupEntity).findOneBy(workspaceId != null ? { id, workspaceId } : { id });
      if (!group) throw new NotFoundException(`Canvas group ${id} not found`);
      const members: Array<{ ref: GroupMemberRef; item: { x: number; y: number; width: number; height: number } }> = [];
      for (const kind of ['container', 'service', 'task', 'canvas-item'] as const) {
        const rows = await this.repositoryFor(kind, manager).findBy({ groupId: id } as never);
        rows.forEach((item) => members.push({ ref: { kind, id: item.id }, item }));
      }
      if (members.length < 2) throw new BadRequestException('The group has fewer than two elements');
      const minX = Math.min(...members.map(({ item }) => item.x));
      const minY = Math.min(...members.map(({ item }) => item.y));
      const maxX = Math.max(...members.map(({ item }) => item.x + item.width));
      const maxY = Math.max(...members.map(({ item }) => item.y + item.height));
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      for (const { ref, item } of members) {
        const x = clamp(centerX + (item.x - centerX) * scale + deltaX, -100000, 100000);
        const y = clamp(centerY + (item.y - centerY) * scale + deltaY, -100000, 100000);
        const width = clamp(item.width * scale, 100, 800);
        const height = clamp(item.height * scale, 80, 600);
        const repo = this.repositoryFor(ref.kind, manager);
        const result = await repo.update({ id: ref.id, groupId: id } as never, { x, y, width, height } as never);
        if ((result.affected ?? 0) === 0) throw new ConflictException(`Group member ${ref.kind}/${ref.id} changed during transform`);
      }
      return { moved: members.length, scale };
    });
  }

  private repositoryFor(kind: TopologyGroupMemberKind, manager: EntityManager) {
    if (kind === 'container') return manager.getRepository(ContainerEntity);
    if (kind === 'service') return manager.getRepository(ServiceEntity);
    if (kind === 'task') return manager.getRepository(TaskEntity);
    return manager.getRepository(TopologyCanvasItemEntity);
  }
}

function deduplicateRefs(refs: GroupMemberRef[]): GroupMemberRef[] {
  const seen = new Set<string>();
  return refs.filter((ref) => {
    const key = `${ref.kind}:${ref.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

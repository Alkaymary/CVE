import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopologyCanvasItemEntity } from '../../core/entities/topology-canvas-item.entity';
import { TopologyCanvasGroupEntity } from './topology-canvas-group.entity';
import { TopologyGroupsService } from './topology-groups.service';

describe('TopologyGroupsService', () => {
  it('scales grouped positions and dimensions around their shared center in one transaction', async () => {
    const container = { id: 1, groupId: 4, x: 0, y: 0, width: 200, height: 100 };
    const note = { id: 2, groupId: 4, x: 300, y: 0, width: 100, height: 100 };
    const updates: Array<{ kind: string; id: number; patch: object }> = [];
    const manager = {} as EntityManager;
    const repositories = new Map<unknown, object>([
      [TopologyCanvasGroupEntity, { findOneBy: async () => ({ id: 4, name: 'Production' }) }],
      [ContainerEntity, { findBy: async () => [container], update: async (where: { id: number }, patch: object) => { updates.push({ kind: 'container', id: where.id, patch }); return { affected: 1 }; } }],
      [TopologyCanvasItemEntity, { findBy: async () => [note], update: async (where: { id: number }, patch: object) => { updates.push({ kind: 'canvas-item', id: where.id, patch }); return { affected: 1 }; } }],
      [ServiceEntity, { findBy: async () => [], update: async () => ({ affected: 0 }) }],
      [TaskEntity, { findBy: async () => [], update: async () => ({ affected: 0 }) }],
    ]);
    manager.getRepository = ((entity: unknown) => repositories.get(entity)) as EntityManager['getRepository'];
    const dataSource = { transaction: async <T>(work: (transactionManager: EntityManager) => Promise<T>) => work(manager) };
    const service = new TopologyGroupsService({} as Repository<TopologyCanvasGroupEntity>, dataSource as unknown as DataSource);

    const result = await service.transform(4, { scale: 2 });

    assert.deepEqual(result, { moved: 2, scale: 2 });
    assert.deepEqual(updates, [
      { kind: 'container', id: 1, patch: { x: -200, y: -50, width: 400, height: 200 } },
      { kind: 'canvas-item', id: 2, patch: { x: 400, y: -50, width: 200, height: 200 } },
    ]);
  });
});

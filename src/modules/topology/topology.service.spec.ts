import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ContainerEntity } from '../../core/entities/container.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { TopoEdgeEntity } from '../../core/entities/topo-edge.entity';
import { TopologyService } from './topology.service';

describe('TopologyService asset history', () => {
  it('records service/task assignment in the same transaction as the asset update', async () => {
    const manager = {} as EntityManager;
    const current = { id: 17, name: 'portal.example', serviceId: null, taskId: null };
    const activity: unknown[] = [];
    let update: unknown;
    const repositories = new Map<unknown, object>([
      [TaskEntity, { findOne: async () => ({ id: 6, serviceId: 4 }) }],
      [ServiceEntity, { findOne: async () => ({ id: 4, name: 'Portal' }) }],
      [AssetEntity, {
        findOne: async () => current,
        update: async (_where: unknown, patch: unknown) => { update = patch; return { affected: 1 }; },
      }],
    ]);
    const activities = { record: async (input: unknown, activityManager: unknown) => {
      assert.equal(activityManager, manager);
      activity.push(input);
    } };
    const dataSource = {
      transaction: async <T>(work: (transactionManager: EntityManager) => Promise<T>) => work(manager),
    };
    const service = new TopologyService(
      {} as Repository<ContainerEntity>,
      {} as Repository<ServiceEntity>,
      {} as Repository<TaskEntity>,
      {} as Repository<AssetEntity>,
      {} as Repository<TopoEdgeEntity>,
      {} as never,
      dataSource as unknown as DataSource,
      activities as never,
      { resolve: async () => ({ all: true, assetIds: [], topology: { containers: [], services: [], tasks: [] } }) } as never,
    );
    manager.getRepository = ((entity: unknown) => repositories.get(entity)) as EntityManager['getRepository'];

    await service.assignAsset(17, null, 6);

    assert.deepEqual(update, { serviceId: 4, taskId: 6 });
    assert.deepEqual(activity[0], {
      assetId: 17,
      assetName: 'portal.example',
      category: 'asset',
      action: 'asset.assignment.changed',
      outcome: 'success',
      details: {
        reason: 'assigned',
        from: { serviceId: null, taskId: null },
        to: { serviceId: 4, taskId: 6 },
      },
    });
  });

  it('persists canvas drop coordinates when creating a container', async () => {
    const containerRepo = {
      count: async () => 0,
      create: (value: object) => value,
      save: async (value: object) => value,
    };
    const service = new TopologyService(
      containerRepo as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      { resolve: async () => ({ all: true, assetIds: [], topology: { containers: [], services: [], tasks: [] } }) } as never,
    );

    const created = await service.createContainer('Production', 420, 260);

    assert.deepEqual(created, { name: 'Production', x: 420, y: 260, position: 0, workspaceId: null });
  });
});

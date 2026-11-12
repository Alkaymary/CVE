import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AssetActivityEntity } from '../entities/asset-activity.entity';
import { AssetActivityService } from './asset-activity.service';

describe('AssetActivityService', () => {
  it('writes activity through the caller transaction when supplied', async () => {
    let saved: unknown;
    const repository = {
      create: (value: object) => value,
      save: async (value: object) => { saved = value; return value; },
    };
    const manager = { getRepository: (entity: unknown) => {
      assert.equal(entity, AssetActivityEntity);
      return repository;
    } };
    const service = new AssetActivityService({} as never);

    await service.record({
      assetId: 17,
      assetName: 'portal.example',
      category: 'technology',
      action: 'technology.version.updated',
      outcome: 'success',
      details: { versionBefore: '1.0', versionAfter: '1.1' },
    }, manager as never);

    assert.deepEqual(saved, {
      assetId: 17,
      assetName: 'portal.example',
      category: 'technology',
      action: 'technology.version.updated',
      outcome: 'success',
      details: { versionBefore: '1.0', versionAfter: '1.1' },
      referenceId: null,
    });
  });

  it('returns a stable descending cursor page and applies a category filter', async () => {
    let query: Record<string, unknown> | undefined;
    const rows = [{ id: 9 }, { id: 8 }, { id: 7 }];
    const repository = { find: async (options: Record<string, unknown>) => { query = options; return rows; } };
    const service = new AssetActivityService(repository as never);

    const result = await service.list(17, { limit: 2, beforeId: 12, category: 'scan' });

    assert.equal(result.hasMore, true);
    assert.equal(result.nextBeforeId, 8);
    assert.deepEqual(result.items, rows.slice(0, 2));
    assert.deepEqual(query?.order, { id: 'DESC' });
    assert.equal(query?.take, 3);
    assert.equal((query?.where as Record<string, unknown>).assetId, 17);
    assert.equal((query?.where as Record<string, unknown>).category, 'scan');
  });
});

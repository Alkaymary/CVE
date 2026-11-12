import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TopologyCanvasItemEntity } from '../../core/entities/topology-canvas-item.entity';
import { TopologyCanvasService } from './topology-canvas.service';

describe('TopologyCanvasService', () => {
  it('creates a freeform note with safe server defaults', async () => {
    let saved: unknown;
    const repository = {
      count: async () => 0,
      create: (value: object) => value,
      save: async (value: object) => { saved = value; return value; },
    };
    const service = new TopologyCanvasService(repository as never);

    await service.create({ kind: 'note', content: 'Public API', x: 400, y: 220 }, 1);

    assert.deepEqual(saved, {
      kind: 'note', content: 'Public API', x: 400, y: 220,
      width: 240, height: 180, tone: 'amber', imageDataUrl: null, groupId: null, workspaceId: 1,
    });
  });

  it('updates one canvas item and returns not found instead of silently succeeding', async () => {
    const item = { id: 7, kind: 'text', content: 'Old', x: 10, y: 20, width: 220, height: 90, tone: 'neutral' };
    let persisted: unknown;
    const repository = {
      findOneBy: async () => item,
      save: async (value: object) => { persisted = value; return value; },
      delete: async () => ({ affected: 0 }),
    };
    const service = new TopologyCanvasService(repository as never);

    await service.update(7, { content: 'Updated', tone: 'red' });
    assert.equal((persisted as typeof item).content, 'Updated');
    assert.equal((persisted as typeof item).tone, 'red');
    await assert.rejects(service.remove(999), /Canvas item 999 not found/);
    assert.equal(TopologyCanvasItemEntity.name, 'TopologyCanvasItemEntity');
  });

  it('rejects unsupported image encodings before persistence', async () => {
    const repository = {
      count: async () => 0,
      create: (value: object) => value,
      save: async (value: object) => value,
    };
    const service = new TopologyCanvasService(repository as never);

    let caught: unknown = null;
    try {
      await service.create({ kind: 'image', content: 'bad.svg', imageDataUrl: 'data:image/svg+xml;base64,PHN2Zz4=' }, 1);
    } catch (error) {
      caught = error;
    }
    assert.ok(caught instanceof Error);
    assert.equal((caught as { response?: { message?: string } }).response?.message, 'Only PNG, JPEG, and WebP images are supported');
  });
});

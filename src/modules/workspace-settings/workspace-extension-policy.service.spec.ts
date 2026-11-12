import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BadRequestException } from '@nestjs/common';
import { WorkspaceExtensionPolicyService } from './workspace-extension-policy.service';

class MemoryRepo {
  rows = new Map<number, Record<string, unknown>>();

  findOne({ where }: { where: { workspaceId: number } }) {
    return Promise.resolve(this.rows.get(where.workspaceId) ?? null);
  }

  create(value: Record<string, unknown>) {
    return { ...value };
  }

  save(row: Record<string, unknown>) {
    const workspaceId = Number(row.workspaceId);
    const stored = {
      ...row,
      updatedAt: new Date('2026-11-08T12:00:00.000Z'),
    };
    this.rows.set(workspaceId, stored);
    return Promise.resolve(stored);
  }
}

describe('WorkspaceExtensionPolicyService', () => {
  it('defaults every capability on when no row exists', async () => {
    const service = new WorkspaceExtensionPolicyService(new MemoryRepo() as never);
    const view = await service.view(9);
    assert.equal(view.source, 'default');
    assert.equal(view.allowWebhook, true);
    assert.equal(view.allowEmail, true);
    assert.equal(view.allowTelegram, true);
    assert.equal(view.allowAi, true);
  });

  it('persists a disable without inventing other defaults incorrectly', async () => {
    const repo = new MemoryRepo();
    const service = new WorkspaceExtensionPolicyService(repo as never);
    const view = await service.update(3, { allowTelegram: false }, 'console');
    assert.equal(view.source, 'stored');
    assert.equal(view.allowTelegram, false);
    assert.equal(view.allowWebhook, true);
    assert.equal(view.updatedBy, 'console');
    assert.equal(await service.isAllowed(3, 'telegram'), false);
    assert.equal(await service.isAllowed(3, 'webhook'), true);
  });

  it('assertAllowed refuses a disabled capability', async () => {
    const service = new WorkspaceExtensionPolicyService(new MemoryRepo() as never);
    await service.update(1, { allowWebhook: false }, null);
    await assert.rejects(
      () => service.assertAllowed(1, 'webhook'),
      (error: unknown) => error instanceof BadRequestException,
    );
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TenantDataSourceManager } from './tenant-data-source.manager';

function managerWith(schemaRouting: boolean, findOne: () => Promise<unknown>): TenantDataSourceManager {
  const config = { get: (key: string) => (key === 'tenancy.schemaRouting' ? schemaRouting : undefined) };
  return new TenantDataSourceManager(config as never, { findOne } as never);
}

describe('TenantDataSourceManager routing gate', () => {
  it('reads the control tables without touching the workspace while routing is off', async () => {
    const manager = managerWith(false, async () => {
      throw new Error('workspace must not be read while routing is off');
    });
    assert.equal(await manager.forWorkspace(1), null);
  });

  it('keeps a department without a schema on the control tables when routing is on', async () => {
    const manager = managerWith(true, async () => ({ id: 1, schemaName: null }));
    assert.equal(await manager.forWorkspace(1), null);
  });
});

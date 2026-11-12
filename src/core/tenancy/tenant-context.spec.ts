import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { DataSource } from 'typeorm';
import { TenantFrameMiddleware } from './tenant-frame.middleware';
import { bindTenant, currentTenant, openTenantFrame, runWithTenant } from './tenant-context';

const store = (workspaceId: number) => ({
  workspaceId,
  dataSource: { name: `ws_${workspaceId}` } as unknown as DataSource,
});

const tick = () => new Promise<void>((resolve) => setImmediate(resolve));

describe('tenant context frames', () => {
  it('has no tenant outside a frame and refuses to bind one', () => {
    assert.equal(currentTenant(), undefined);
    assert.throws(() => bindTenant(store(1)), /request frame/);
  });

  it('keeps a binding visible across the awaits of its own request', async () => {
    await openTenantFrame(async () => {
      bindTenant(store(1));
      await tick();
      await tick();
      assert.equal(currentTenant()?.workspaceId, 1);
    });
  });

  it('does not carry a binding into the next request', async () => {
    await openTenantFrame(async () => {
      bindTenant(store(1));
      await tick();
    });
    await openTenantFrame(async () => {
      await tick();
      assert.equal(currentTenant(), undefined);
    });
  });

  it('keeps concurrent requests apart', async () => {
    const seen = await Promise.all([1, 2, 3].map((id) => openTenantFrame(async () => {
      bindTenant(store(id));
      await tick();
      return currentTenant()?.workspaceId;
    })));
    assert.deepEqual(seen, [1, 2, 3]);
  });

  it('restores the request binding after a job context ends', async () => {
    await openTenantFrame(async () => {
      bindTenant(store(1));
      await runWithTenant(store(2), async () => {
        assert.equal(currentTenant()?.workspaceId, 2);
      });
      assert.equal(currentTenant()?.workspaceId, 1);
    });
  });

  it('gives a job the department it was started for', async () => {
    const seen = await runWithTenant(store(5), async () => {
      await tick();
      return currentTenant()?.workspaceId;
    });
    assert.equal(seen, 5);
    assert.equal(currentTenant(), undefined);
  });

  it('middleware opens the frame that a later guard can bind', async () => {
    const middleware = new TenantFrameMiddleware();
    const seen = await new Promise<number | undefined>((resolve) => {
      middleware.use({} as never, {} as never, () => {
        bindTenant(store(4));
        setImmediate(() => resolve(currentTenant()?.workspaceId));
      });
    });
    assert.equal(seen, 4);
  });
});

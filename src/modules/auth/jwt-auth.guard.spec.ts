import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ServiceUnavailableException } from '@nestjs/common';
import { currentTenant, openTenantFrame } from '../../core/tenancy/tenant-context';
import { JwtAuthGuard } from './jwt-auth.guard';

const member = { id: 7, username: 'member', role: 'member', realm: 'app' };
const membership = {
  workspaceId: 1,
  role: 'analyst',
  permissions: [],
  scopeAll: true,
  workspaceStatus: 'active',
};

function guardWith(forWorkspace: () => Promise<unknown>): JwtAuthGuard {
  const jwt = { verifyAsync: async () => ({ sub: member.id }) };
  return new JwtAuthGuard(
    { getAllAndOverride: () => undefined } as never,
    jwt as never,
    jwt as never,
    { findActive: async () => member } as never,
    { resolve: async () => membership } as never,
    {} as never,
    { forWorkspace } as never,
  );
}

function memberContext() {
  const req = {
    headers: { authorization: 'Bearer token-without-realm', 'x-workspace-id': '1' },
    method: 'GET',
    url: '/api/assets',
    originalUrl: '/api/assets',
  };
  return {
    switchToHttp: () => ({ getRequest: () => req }),
    getHandler: () => undefined,
    getClass: () => undefined,
  } as never;
}

describe('JwtAuthGuard tenant binding', () => {
  it('binds the department schema into the request frame', async () => {
    const dataSource = { name: 'ws_1' };
    const guard = guardWith(async () => dataSource);
    const seen = await openTenantFrame(async () => {
      assert.equal(await guard.canActivate(memberContext()), true);
      return currentTenant()?.dataSource;
    });
    assert.equal(seen, dataSource);
  });

  it('leaves a department without routing on the control tables', async () => {
    const guard = guardWith(async () => null);
    const seen = await openTenantFrame(async () => {
      await guard.canActivate(memberContext());
      return currentTenant();
    });
    assert.equal(seen, undefined);
  });

  it('fails closed when a department schema cannot be opened', async () => {
    const guard = guardWith(async () => {
      throw new Error('connection refused');
    });
    await openTenantFrame(async () => {
      await assert.rejects(guard.canActivate(memberContext()), ServiceUnavailableException);
      assert.equal(currentTenant(), undefined);
    });
  });
});

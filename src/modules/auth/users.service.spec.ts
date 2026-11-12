import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROLE_PRESETS } from './permissions';
import { UsersService } from './users.service';

function serviceWith(options: {
  existing?: unknown;
  assetScopes?: { find: () => Promise<unknown[]> };
  topologyScopes?: { find: () => Promise<unknown[]> };
  memberships?: { workspaceId: number; role: string; permissions: string[]; scopeAll: boolean }[];
} = {}) {
  const saved: Record<string, unknown>[] = [];
  const repo = {
    findOne: async () => options.existing ?? null,
    count: async () => 1,
    save: async (value: unknown) => value,
    manager: {
      transaction: async (work: (manager: unknown) => Promise<unknown>) => work({
        getRepository: () => ({
          create: (value: unknown) => value,
          save: async (value: unknown) => { saved.push(value as Record<string, unknown>); return value; },
          delete: async () => ({ affected: 0 }),
        }),
      }),
    },
  };
  const events = { emitDurable: async () => {} };
  const scope = {
    assertTopologyNodesExist: async () => {},
    assertScopeSubset: async () => {},
    resolve: async () => ({ all: false, assetIds: [], topology: { containers: [], services: [], tasks: [] } }),
    addDirectAsset: async () => {},
  };
  const service = new UsersService(
    repo as never,
    {} as never,
    events as never,
    (options.assetScopes ?? { find: async () => [] }) as never,
    (options.topologyScopes ?? { find: async () => [] }) as never,
    scope as never,
    { defaultId: async () => 1, exists: async () => true } as never,
    {
      forUser: async () => options.memberships ?? [],
      forUsers: async () => new Map(),
      userIdsInWorkspace: async () => [],
      scopeAllOf: async () => null,
      upsert: async (_userId: number, workspaceId: number) => ({ id: 1, workspaceId }),
      remove: async () => {},
    } as never,
  );
  return { service, saved };
}

const manager = {
  id: 7,
  role: 'viewer',
  scopeAll: false,
  permissions: ['users:manage', 'assets:view'],
};

test('a manager cannot grant permissions it does not hold', async () => {
  const { service } = serviceWith();
  await assert.rejects(
    service.create(manager as never, {
      username: 'sub-user',
      password: 'Sub-Pass-123',
      role: 'viewer',
      permissions: ['assets:create'],
      scopeAll: false,
      assetIds: [],
      topology: [],
    }),
    /cannot grant permissions you do not hold/,
  );
});

test('a manager cannot grant access to all assets', async () => {
  const { service } = serviceWith();
  await assert.rejects(
    service.create(manager as never, {
      username: 'sub-user',
      password: 'Sub-Pass-123',
      role: 'viewer',
      permissions: ['assets:view'],
      scopeAll: true,
      assetIds: [],
      topology: [],
    }),
    /cannot grant access to all assets/,
  );
});

test('a manager-created sub-account is attached to the manager', async () => {
  const { service, saved } = serviceWith();
  const created = await service.create(manager as never, {
    username: 'sub-user',
    password: 'Sub-Pass-123',
    role: 'viewer',
    permissions: ['assets:view'],
    scopeAll: false,
    assetIds: [],
    topology: [],
  });
  assert.equal(created.parentUserId, 7);
  assert.equal(created.role, 'member');
  // The account row and its home membership are written together, and the role
  // and permissions live on the membership.
  assert.equal(saved.length, 2);
  assert.deepEqual(
    saved.map((row) => ('username' in row ? 'user' : `membership:${row.workspaceId}:${row.role}`)).sort(),
    ['membership:1:viewer', 'user'],
  );
});

test('a manager without a department cannot change roles', async () => {
  const target = {
    id: 12,
    username: 'child',
    role: 'viewer',
    parentUserId: 7,
    isActive: true,
    scopeAll: false,
    permissions: ['assets:view'],
  };
  const { service } = serviceWith({ existing: target });
  await assert.rejects(
    service.update(manager as never, 12, { role: 'analyst' }),
    /outside your department/,
  );
});

test('a department manager changes a member role inside its own department', async () => {
  const departmentManager = { id: 8, role: 'manager', workspaceId: 1, scopeAll: true, permissions: ['users:manage', 'assets:view'] };
  const target = {
    id: 15,
    username: 'dept-member',
    role: 'member',
    parentUserId: null,
    isActive: true,
    scopeAll: true,
    permissions: [],
  };
  const { service } = serviceWith({
    existing: target,
    memberships: [{ workspaceId: 1, role: 'viewer', permissions: [], scopeAll: true }],
  });
  const updated = await service.update(departmentManager as never, 15, { role: 'analyst' });
  assert.equal(updated.id, 15);
});

test('a department manager cannot change its own role', async () => {
  const departmentManager = { id: 8, role: 'manager', workspaceId: 1, scopeAll: true, permissions: ['users:manage'] };
  const target = {
    id: 8,
    username: 'self',
    role: 'member',
    parentUserId: null,
    isActive: true,
    scopeAll: true,
    permissions: [],
  };
  const { service } = serviceWith({
    existing: target,
    memberships: [{ workspaceId: 1, role: 'manager', permissions: [], scopeAll: true }],
  });
  await assert.rejects(
    service.update(departmentManager as never, 8, { role: 'viewer' }),
    /cannot change your own role/,
  );
});

test('a department manager cannot promote a member to platform admin', async () => {
  const departmentManager = { id: 8, role: 'manager', workspaceId: 1, scopeAll: true, permissions: ['users:manage'] };
  const target = {
    id: 16,
    username: 'dept-member',
    role: 'member',
    parentUserId: null,
    isActive: true,
    scopeAll: true,
    permissions: [],
  };
  const { service } = serviceWith({
    existing: target,
    memberships: [{ workspaceId: 1, role: 'viewer', permissions: [], scopeAll: true }],
  });
  await assert.rejects(
    service.update(departmentManager as never, 16, { role: 'admin' }),
    /Department role must be one of/,
  );
});

test('a manager cannot manage an account outside its sub-accounts', async () => {
  const target = {
    id: 13,
    username: 'other',
    role: 'viewer',
    parentUserId: null,
    isActive: true,
    scopeAll: false,
    permissions: ['assets:view'],
  };
  const { service } = serviceWith({ existing: target });
  await assert.rejects(
    service.update(manager as never, 13, { permissions: ['assets:view'] }),
    /outside your department/,
  );
});

test('a department manager appoints another manager inside its own department', async () => {
  const departmentManager = { id: 8, role: 'manager', workspaceId: 1, scopeAll: true, permissions: ['users:manage'] };
  const { service, saved } = serviceWith();
  await service.create(departmentManager as never, {
    username: 'peer-manager',
    password: 'Peer-Pass-123',
    role: 'manager',
    permissions: [],
    scopeAll: true,
    assetIds: [],
    topology: [],
  });
  assert.ok(saved.some((row) => row.role === 'manager'), 'the membership carries the manager role');
});

test('a manager governs an account that holds a membership in its department', async () => {
  const departmentManager = { id: 8, role: 'manager', workspaceId: 1, scopeAll: true, permissions: ['users:manage'] };
  const target = {
    id: 14,
    username: 'dept-member',
    role: 'analyst',
    parentUserId: null,
    isActive: true,
    scopeAll: true,
    permissions: [],
    workspaceId: 1,
  };
  const { service } = serviceWith({
    existing: target,
    memberships: [{ workspaceId: 1, role: 'analyst', permissions: [], scopeAll: true }],
  });
  const scopes = await service.getScopes(departmentManager as never, 14, 1);
  assert.equal(scopes.scopeAll, true);
});

test('an auditor preset never includes write or user management', () => {
  assert.equal(ROLE_PRESETS.auditor.includes('users:manage'), false);
  assert.equal(ROLE_PRESETS.auditor.includes('assets:create'), false);
  assert.ok(ROLE_PRESETS.auditor.includes('reports:export'));
  assert.ok(ROLE_PRESETS.manager.includes('users:manage'));
});

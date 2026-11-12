import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MembershipsService } from './memberships.service';

type Row = {
  id: number;
  userId: number;
  workspaceId: number;
  role: string;
  permissions: string[];
  scopeAll: boolean;
  isActive: boolean;
  expiresAt?: Date | null;
};

function buildService(rows: Row[], names: Record<number, string> = {}) {
  const repo = {
    find: async ({ where }: { where: unknown }) => {
      const clauses = (Array.isArray(where) ? where : [where]) as Array<{ userId?: unknown; isActive?: boolean; expiresAt?: { _type?: string; value?: Date } }>;
      return rows.filter((row) => clauses.some((clause) => {
        const wanted = clause.userId as { value?: number[] } | number | undefined;
        const ids = Array.isArray((wanted as { value?: number[] })?.value) ? (wanted as { value: number[] }).value : [wanted as number];
        if (!ids.includes(row.userId) || !row.isActive) return false;
        if (clause.expiresAt?._type === 'isNull') return row.expiresAt == null;
        if (clause.expiresAt?.value instanceof Date) return row.expiresAt != null && row.expiresAt > clause.expiresAt.value;
        return true;
      }));
    },
    findOne: async ({ where }: { where: { userId: number; workspaceId?: number } }) =>
      rows.find((row) => row.userId === where.userId && (where.workspaceId === undefined || row.workspaceId === where.workspaceId)) ?? null,
    create: (value: Partial<Row>) => ({ ...value }),
    save: async (value: Row) => value,
    delete: async () => ({ affected: 1 }),
  };
  const workspaces = {
    find: async ({ where }: { where: { id: number }[] }) => where
      .map((entry) => ({ id: entry.id, name: names[entry.id] ?? `#${entry.id}` }))
      .filter((entry) => entry.name.startsWith('#') === false),
    findOne: async ({ where }: { where: { id: number } }) => ({ id: where.id }),
  };
  return new MembershipsService(repo as never, workspaces as never);
}

const base = (workspaceId: number, role: string): Row => ({
  id: workspaceId,
  userId: 7,
  workspaceId,
  role,
  permissions: [],
  scopeAll: true,
  isActive: true,
});

test('a requested department is used only when the account holds it', async () => {
  const service = buildService([base(1, 'analyst'), base(5, 'viewer')]);
  const scoped = await service.resolve({ id: 7, role: 'analyst', workspaceId: 1 }, 5);
  assert.equal(scoped?.workspaceId, 5);
  assert.equal(scoped?.role, 'viewer');
});

test('a department the account does not hold cannot widen access', async () => {
  const service = buildService([base(1, 'analyst'), base(5, 'viewer')]);
  const resolved = await service.resolve({ id: 7, role: 'analyst', workspaceId: 1 }, 99);
  assert.equal(resolved?.workspaceId, 1);
  assert.equal(resolved?.role, 'analyst');
});

test('the home department wins over the first membership', async () => {
  const service = buildService([base(3, 'viewer'), base(5, 'analyst')]);
  const resolved = await service.resolve({ id: 7, role: 'viewer', workspaceId: 5 });
  assert.equal(resolved?.workspaceId, 5);
  assert.equal(resolved?.role, 'analyst');
});

test('an account without memberships resolves to nothing', async () => {
  const service = buildService([]);
  assert.equal(await service.resolve({ id: 7, role: 'viewer', workspaceId: null }), null);
});

test('membership listings carry the department name and effective permissions', async () => {
  const service = buildService([base(2, 'analyst')], { 2: 'Payments' });
  const rows = await service.forUser(7);
  assert.deepEqual(rows.map((row) => [row.workspaceId, row.workspaceName, row.role]), [[2, 'Payments', 'analyst']]);
  assert.ok(rows[0].permissions.includes('assets:view'));
});

test('expired memberships are ignored', async () => {
  const expired = { ...base(2, 'analyst'), expiresAt: new Date(Date.now() - 60_000) };
  const service = buildService([expired]);
  assert.deepEqual(await service.forUser(7), []);
});

test('inactive memberships are ignored', async () => {
  const inactive = { ...base(2, 'analyst'), isActive: false };
  const service = buildService([inactive]);
  assert.deepEqual(await service.forUser(7), []);
});

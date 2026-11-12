import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BreakGlassGrantEntity } from '../../core/entities/break-glass-grant.entity';
import { BreakGlassService } from './break-glass.service';

type Row = Partial<BreakGlassGrantEntity> & { id: number; workspaceId: number; requesterUserId: number };

function build(options: { rows?: Row[]; managerInWorkspace?: boolean } = {}) {
  const rows = options.rows ?? [];
  const grants = {
    find: async ({ where }: { where: { status?: unknown } } = {}) => rows.filter((row) => {
      if (!where?.status) return true;
      const wanted = (where.status as { value?: string[] }).value;
      return Array.isArray(wanted) ? wanted.includes(String(row.status)) : true;
    }),
    findOne: async ({ where }: { where: { id?: number; status?: string; workspaceId?: number } }) =>
      rows.find((row) =>
        (where.id === undefined || row.id === where.id)
        && (where.status === undefined || row.status === where.status)
        && (where.workspaceId === undefined || row.workspaceId === where.workspaceId)) ?? null,
    create: (value: Partial<BreakGlassGrantEntity>) => ({ ...value }),
    save: async (value: Row) => {
      const saved = { ...value, id: value.id ?? rows.length + 1, requestedAt: new Date() } as Row;
      const index = rows.findIndex((row) => row.id === saved.id);
      if (index >= 0) rows[index] = saved;
      else rows.push(saved);
      return saved;
    },
  };
  const users = { findOne: async ({ where }: { where: { id: number } }) => ({ id: where.id, username: 'requester' }) };
  const workspaces = { findOne: async ({ where }: { where: { id: number } }) => ({ id: where.id, name: 'Payments' }) };
  const memberships = {
    findOne: async ({ where }: { where: { userId: number; workspaceId: number } }) =>
      (options.managerInWorkspace && where.userId === 5 && where.workspaceId === 1 ? { id: 1 } : null),
  };
  const audit = { record: async () => {}, recordOrFail: async () => {} };
  return { service: new BreakGlassService(grants as never, users as never, memberships as never, workspaces as never, audit as never), rows };
}

const admin = { id: 1, username: 'admin', role: 'admin' };
const otherAdmin = { id: 2, username: 'admin2', role: 'admin' };
const manager = { id: 5, username: 'mgr', role: 'manager', workspaceId: 1 };

test('only a platform administrator may request access', async () => {
  const { service } = build();
  await assert.rejects(
    () => service.request({ id: 9, username: 'analyst', role: 'analyst' }, { workspaceId: 1, reason: 'investigating ticket', ticketRef: 'SEC-1' }),
    /Only a platform administrator/,
  );
});

test('a request needs a real reason and a ticket', async () => {
  const { service } = build();
  await assert.rejects(() => service.request(admin, { workspaceId: 1, reason: 'short', ticketRef: 'SEC-1' }), /at least 10/);
  await assert.rejects(() => service.request(admin, { workspaceId: 1, reason: 'investigating a report', ticketRef: '' }), /ticket reference/);
});

test('a request stays pending until somebody else approves it', async () => {
  const { service, rows } = build();
  const created = await service.request(admin, { workspaceId: 1, reason: 'investigating ticket SEC-1', ticketRef: 'SEC-1', minutes: 30 });
  assert.equal(created.status, 'pending');
  assert.equal(await service.isActive(admin.id, 1), false);
  await assert.rejects(() => service.approve(admin, created.id), /approved by another person/);
  const approved = await service.approve(otherAdmin, created.id);
  assert.equal(approved.status, 'active');
  assert.ok(rows[0].expiresAt instanceof Date);
  assert.equal(await service.isActive(admin.id, 1), true);
});

test('a department manager may approve, a stranger may not', async () => {
  const { service } = build({ managerInWorkspace: true });
  const created = await service.request(admin, { workspaceId: 1, reason: 'investigating ticket SEC-1', ticketRef: 'SEC-1' });
  await assert.rejects(
    () => service.approve({ id: 6, username: 'other', role: 'manager', workspaceId: 2 }, created.id),
    /Only another platform administrator or the department manager/,
  );
  const approved = await service.approve(manager, created.id);
  assert.equal(approved.status, 'active');
});

test('an expired grant stops working and is marked expired', async () => {
  const { service, rows } = build({
    rows: [{
      id: 1,
      workspaceId: 1,
      requesterUserId: 1,
      status: 'active',
      expiresAt: new Date(Date.now() - 60_000),
      requestedMinutes: 60,
    }],
  });
  assert.equal(await service.isActive(1, 1), false);
  assert.equal(rows[0].status, 'expired');
});

test('revoking closes the grant', async () => {
  const { service } = build();
  const created = await service.request(admin, { workspaceId: 1, reason: 'investigating ticket SEC-1', ticketRef: 'SEC-1' });
  await service.approve(otherAdmin, created.id);
  const revoked = await service.revoke(otherAdmin, created.id);
  assert.equal(revoked.status, 'revoked');
  assert.equal(await service.isActive(admin.id, 1), false);
});

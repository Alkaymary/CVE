import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ProjectAgendaItemAssetEntity,
  ProjectAgendaItemAssigneeEntity,
  ProjectAgendaItemEntity,
} from '../../core/entities/project-agenda-item.entity';
import {
  ProjectAgendaEventEntity,
  ProjectAgendaMessageEntity,
} from '../../core/entities/project-agenda-message.entity';
import { ProjectAgendaService } from './project-agenda.service';

interface Row { id?: number; [key: string]: unknown }

function repo<T extends Row>(rows: T[]) {
  let sequence = rows.length;
  // TypeORM operators (In, IsNull, ...) arrive as objects with a _value field.
  const equals = (left: unknown, right: unknown): boolean => {
    if (right && typeof right === 'object' && '_value' in (right as Record<string, unknown>)) {
      const value = (right as { _value: unknown })._value;
      return Array.isArray(value) ? value.includes(left) : left === value;
    }
    return left === right;
  };
  const matches = (row: T, where?: Record<string, unknown>) => !where
    || Object.entries(where).every(([key, value]) => equals(row[key], value));
  const saveOne = (value: T): T => {
    if (value.id === undefined) {
      sequence += 1;
      value.id = sequence;
      rows.push(value);
    } else {
      const index = rows.findIndex((row) => row.id === value.id);
      if (index >= 0) rows[index] = value;
      else rows.push(value);
    }
    return value;
  };
  return {
    rows,
    find: async (options?: { where?: Record<string, unknown> }) => rows.filter((row) => matches(row, options?.where)),
    findOne: async (options?: { where?: Record<string, unknown> }) => rows.find((row) => matches(row, options?.where)) ?? null,
    create: (value: T) => value,
    save: async (value: T | T[]): Promise<T | T[]> => (Array.isArray(value)
      ? value.map(saveOne)
      : saveOne(value)),
    delete: async (criteria: Record<string, unknown>) => {
      for (let index = rows.length - 1; index >= 0; index -= 1) {
        if (matches(rows[index], criteria)) rows.splice(index, 1);
      }
      return { affected: 1 };
    },
  };
}

function build(status = 'active') {
  const items = repo<Row>([]);
  const assigneeLinks = repo<Row>([]);
  const assetLinks = repo<Row>([]);
  const events = repo<Row>([]);
  const messages = repo<Row>([]);
  const repositories = new Map<unknown, unknown>([
    [ProjectAgendaItemEntity, items],
    [ProjectAgendaItemAssigneeEntity, assigneeLinks],
    [ProjectAgendaItemAssetEntity, assetLinks],
    [ProjectAgendaEventEntity, events],
    [ProjectAgendaMessageEntity, messages],
  ]);
  // The service writes the item and its link rows in one transaction, so the
  // harness exposes the same getRepository surface a real EntityManager has.
  (items as unknown as Record<string, unknown>).manager = {
    transaction: async <R>(work: (manager: unknown) => Promise<R>): Promise<R> => work({
      getRepository: (entity: unknown) => repositories.get(entity),
    }),
  };
  const projects = repo<Row>([
    { id: 10, workspaceId: 1, key: 'ASM-001', name: 'Platform', status },
    { id: 11, workspaceId: 2, key: 'ASM-002', name: 'Other department', status: 'active' },
  ]);
  const assets = repo<Row>([
    { id: 100, workspaceId: 1, projectId: 10, name: 'www.example.com' },
    { id: 102, workspaceId: 1, projectId: 10, name: 'api.example.com' },
    { id: 101, workspaceId: 1, projectId: 11, name: 'someone-else.example.com' },
  ]);
  const users = repo<Row>([
    { id: 4, username: 'ali', displayName: 'Ali Hassan', isActive: true },
    { id: 6, username: 'sara', displayName: 'Sara Nabil', isActive: true },
    { id: 5, username: 'gone', displayName: 'Inactive', isActive: false },
  ]);
  const cves = repo<Row>([{ id: 1, cveId: 'CVE-2024-12345' }]);
  const memberships = {
    forUser: async (userId: number) => (userId === 4 || userId === 6 ? [{ workspaceId: 1, role: 'analyst' }] : []),
    userIdsInWorkspace: async (workspaceId: number) => (workspaceId === 1 ? [4, 5, 6] : []),
  };
  const auditActions: string[] = [];
  const audit = { record: async (input: { action: string }) => { auditActions.push(input.action); } };
  const service = new ProjectAgendaService(
    items as never,
    assigneeLinks as never,
    assetLinks as never,
    events as never,
    messages as never,
    projects as never,
    projects as never,
    items as never,
    assets as never,
    users as never,
    cves as never,
    memberships as never,
    audit as never,
    assigneeLinks as never,
    assetLinks as never,
    events as never,
    messages as never,
  );
  return { service, items, assigneeLinks, assetLinks, events, manager: { id: 4, role: 'manager', workspaceId: 1 }, auditActions };
}

describe('project agenda service', () => {
  it('stores a date-only due date as the end of that day, never midnight', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, { title: 'Close retest', dueAt: '2026-12-01' });
    assert.equal(item.dueAt?.toISOString(), '2026-12-01T23:59:59.999Z');
    assert.equal(item.overdue, false);
  });

  it('stores a date-only start as the beginning of that day', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, { title: 'Kickoff', startsAt: '2026-12-01' });
    assert.equal(item.startsAt?.toISOString(), '2026-12-01T00:00:00.000Z');
  });

  it('rejects a window that starts after it is due', async () => {
    const { service, manager } = build();
    await assert.rejects(
      () => service.create(manager as never, 10, { title: 'Backwards', startsAt: '2026-12-05', dueAt: '2026-12-01' }),
      /start of the window/,
    );
  });

  it('derives overdue on read and keeps a done item from going overdue', async () => {
    const { service, manager, items } = build();
    const late = await service.create(manager as never, 10, { title: 'Late task', dueAt: '2020-01-01' });
    assert.equal(late.overdue, true);
    const closed = await service.update(manager as never, late.id, { status: 'done' });
    assert.equal(closed.overdue, false);
    assert.equal(items.rows[0].status, 'done');
  });

  it('refuses an asset from another project and an inactive assignee', async () => {
    const { service, manager } = build();
    await assert.rejects(
      () => service.create(manager as never, 10, { title: 'Scoped', assetIds: [101] }),
      /does not belong to this project/,
    );
    await assert.rejects(
      () => service.create(manager as never, 10, { title: 'Scoped', assigneeUserIds: [5] }),
      /active account/,
    );
  });

  it('assigns several accounts and several assets in one item', async () => {
    const { service, manager, assigneeLinks, assetLinks } = build();
    const item = await service.create(manager as never, 10, {
      title: 'Retest exposure',
      kind: 'remediation_followup',
      assetIds: [100, 102, 100],
      assigneeUserIds: [6, 4],
      cveId: 'CVE-2024-12345',
    });
    assert.deepEqual(item.assignees.map((link) => link.name), ['Ali Hassan', 'Sara Nabil']);
    assert.deepEqual(item.assets.map((link) => link.name), ['api.example.com', 'www.example.com']);
    assert.equal(item.cveId, 'CVE-2024-12345');
    assert.equal(item.kind, 'remediation_followup');
    // Duplicates collapse, so the join table holds one row per pair.
    assert.equal(assigneeLinks.rows.length, 2);
    assert.equal(assetLinks.rows.length, 2);
  });

  it('replaces the sets on update and keeps them when only the status changes', async () => {
    const { service, manager, assigneeLinks, assetLinks } = build();
    const item = await service.create(manager as never, 10, {
      title: 'Shared work',
      assigneeUserIds: [4],
      assetIds: [100],
    });
    const widened = await service.update(manager as never, item.id, {
      assigneeUserIds: [4, 6],
      assetIds: [100, 102],
    });
    assert.equal(widened.assignees.length, 2);
    assert.equal(widened.assets.length, 2);

    const closed = await service.update(manager as never, item.id, { status: 'done' });
    assert.equal(closed.status, 'done');
    assert.equal(closed.assignees.length, 2, 'a status change must not clear the assignees');
    assert.equal(assigneeLinks.rows.length, 2);
    assert.equal(assetLinks.rows.length, 2);
  });

  it('clears both sets when empty arrays are sent', async () => {
    const { service, manager, assigneeLinks, assetLinks } = build();
    const item = await service.create(manager as never, 10, {
      title: 'Unassign me',
      assigneeUserIds: [4],
      assetIds: [100],
    });
    const cleared = await service.update(manager as never, item.id, { assigneeUserIds: [], assetIds: [] });
    assert.deepEqual(cleared.assignees, []);
    assert.deepEqual(cleared.assets, []);
    assert.equal(assigneeLinks.rows.length, 0);
    assert.equal(assetLinks.rows.length, 0);
  });

  it('rejects a CVE that is not in the corpus', async () => {
    const { service, manager } = build();
    await assert.rejects(
      () => service.create(manager as never, 10, { title: 'Ghost', cveId: 'CVE-1999-0001' }),
      /not in the vulnerability corpus/,
    );
  });

  it('refuses writes on an archived project but still lists the agenda', async () => {
    const archived = build('archived');
    await assert.rejects(
      () => archived.service.create(archived.manager as never, 10, { title: 'Too late' }),
      /archived project/,
    );
    const view = await archived.service.list(archived.manager as never, 10);
    assert.deepEqual(view.items, []);
  });

  it('separates overdue, due-this-week and completion counters', async () => {
    const { service, manager, items } = build();
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    items.rows.push(
      { id: 1, workspaceId: 1, projectId: 10, kind: 'task', title: 'Past', priority: 'high', status: 'in_progress', dueAt: new Date(now - 2 * day) },
      { id: 2, workspaceId: 1, projectId: 10, kind: 'task', title: 'Soon', priority: 'medium', status: 'planned', dueAt: new Date(now + 2 * day) },
      { id: 3, workspaceId: 1, projectId: 10, kind: 'task', title: 'Later', priority: 'low', status: 'planned', dueAt: new Date(now + 40 * day) },
      { id: 4, workspaceId: 1, projectId: 10, kind: 'task', title: 'Done', priority: 'low', status: 'done', dueAt: new Date(now - 10 * day) },
      { id: 5, workspaceId: 1, projectId: 10, kind: 'task', title: 'Dropped', priority: 'low', status: 'cancelled', dueAt: null },
    );
    const summary = await service.summary(10);
    assert.equal(summary.total, 5);
    assert.equal(summary.open, 3);
    assert.equal(summary.overdue, 1);
    assert.equal(summary.dueThisWeek, 1);
    assert.equal(summary.done, 1);
    assert.equal(summary.cancelled, 1);
    assert.equal(summary.completionRate, 25);
    assert.equal(summary.nextDueAt?.toISOString(), new Date(now + 2 * day).toISOString());
  });

  it('offers only this project\'s assets and the active department accounts', async () => {
    const { service, manager } = build();
    const view = await service.list(manager as never, 10);
    assert.deepEqual(view.options.assets, [
      { id: 100, name: 'www.example.com' },
      { id: 102, name: 'api.example.com' },
    ]);
    // Account 5 is inactive, so it is not offered even though it holds a membership.
    assert.deepEqual(view.options.assignees, [
      { id: 4, name: 'Ali Hassan' },
      { id: 6, name: 'Sara Nabil' },
    ]);
  });

  it('hides another department project from a scoped viewer', async () => {
    const { service, manager } = build();
    await assert.rejects(() => service.list(manager as never, 11), /another department/);
  });

  it('deletes an item and audits the removal', async () => {
    const { service, manager, items, auditActions } = build();
    const item = await service.create(manager as never, 10, { title: 'Temporary' });
    await service.remove(manager as never, item.id);
    assert.equal(items.rows.length, 0);
    assert.deepEqual(auditActions, ['project.agenda.create', 'project.agenda.delete']);
  });
});

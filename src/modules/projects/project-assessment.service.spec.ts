import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ProjectAssessmentAssetEntity, ProjectAssessmentAssessorEntity, ProjectAssessmentEntity } from '../../core/entities/project-assessment.entity';
import { ProjectAssessmentService } from './project-assessment.service';

interface Row { id?: number; [key: string]: unknown }

const DAY = 24 * 60 * 60 * 1000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();

function repo<T extends Row>(rows: T[]) {
  let sequence = rows.length;
  // TypeORM operators (In, ...) arrive as objects with a _value field.
  const equals = (left: unknown, right: unknown): boolean => {
    if (right && typeof right === 'object' && '_value' in (right as Record<string, unknown>)) {
      const value = (right as { _value: unknown })._value;
      return Array.isArray(value) ? value.includes(left) : left === value;
    }
    return left === right;
  };
  const matches = (row: T, where?: Record<string, unknown>) => !where
    || Object.entries(where).every(([key, value]) => equals(row[key], value));
  const saveOne = (input: T): T => {
    const row = { ...input } as T;
    if (row.id == null) {
      sequence += 1;
      row.id = sequence;
      row.createdAt = new Date();
    }
    row.updatedAt = new Date();
    const index = rows.findIndex((existing) => existing.id === row.id);
    if (index >= 0) rows[index] = row;
    else rows.push(row);
    return row;
  };
  const repo = {
    rows,
    find: async (options?: { where?: Record<string, unknown> }) => rows.filter((row) => matches(row, options?.where)),
    findOne: async (options?: { where?: Record<string, unknown> }) => rows.find((row) => matches(row, options?.where)) ?? null,
    create: (input: T) => ({ ...input }) as T,
    save: async (input: T | T[]): Promise<T | T[]> => (Array.isArray(input)
      ? input.map(saveOne)
      : saveOne(input)),
    delete: async (where: Record<string, unknown>) => {
      for (let index = rows.length - 1; index >= 0; index -= 1) {
        if (matches(rows[index], where)) rows.splice(index, 1);
      }
      return { affected: 1 };
    },
    manager: {} as { transaction: <R>(work: (manager: unknown) => Promise<R>) => Promise<R> },
  };
  return repo;
}

function build(status = 'active') {
  const assessments = repo<Row>([]);
  const links = repo<Row>([]);
  const assessorLinks = repo<Row>([]);
  const projects = repo<Row>([
    { id: 10, workspaceId: 1, key: 'ASM-001', name: 'Platform', status },
    { id: 11, workspaceId: 2, key: 'ASM-002', name: 'Other department', status: 'active' },
  ]);
  // The control-plane project rows are a separate table from the department one,
  // so the harness keeps them apart and seeds them per test.
  const projectRecords = repo<Row>([]);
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
  const memberships = {
    forUser: async (userId: number) => (userId === 4 || userId === 6 ? [{ workspaceId: 1 }] : []),
    userIdsInWorkspace: async (workspaceId: number) => (workspaceId === 1 ? [4, 6] : []),
  };
  const repositories = new Map<unknown, unknown>([
    [ProjectAssessmentEntity, assessments],
    [ProjectAssessmentAssetEntity, links],
    [ProjectAssessmentAssessorEntity, assessorLinks],
  ]);
  const manager = {
    transaction: async <R>(work: (manager: unknown) => Promise<R>): Promise<R> => work({
      getRepository: (entity: unknown) => repositories.get(entity),
    }),
  };
  assessments.manager = manager;
  links.manager = manager;
  assessorLinks.manager = manager;

  const auditActions: string[] = [];
  const audit = { record: async (input: { action: string }) => { auditActions.push(input.action); } };
  const service = new ProjectAssessmentService(
    assessments as never,
    links as never,
    assessorLinks as never,
    projects as never,
    projectRecords as never,
    assets as never,
    users as never,
    memberships as never,
    audit as never,
  );
  return {
    service,
    assessments,
    links,
    assessorLinks,
    projects,
    projectRecords,
    manager: { id: 4, role: 'manager', workspaceId: 1 },
    auditActions,
    scoped: { id: 3, role: 'analyst', workspaceId: 1 },
  };
}

/** Everything a sanctioned engagement needs, with a window around today. */
function authorizedBody(overrides: Record<string, unknown> = {}) {
  return {
    name: 'External penetration test',
    status: 'authorized',
    kind: 'penetration_test',
    authorizationRef: 'SOW-2026-014',
    authorizedBy: 'Chief Information Security Office',
    validFrom: iso(-1),
    validTo: iso(30),
    assetIds: [100],
    ...overrides,
  };
}

describe('project assessment service', () => {
  it('finds the project on the control plane when the department schema has no row', async () => {
    const { service, projects, projectRecords, manager } = build();
    // This is the shape of a department whose project rows were written on the
    // control plane: the scoped table is empty, the control table holds it.
    projects.rows.length = 0;
    projectRecords.rows.push({ id: 10, workspaceId: 1, key: 'ASM-001', name: 'Platform', status: 'active' });

    const view = await service.list(manager as never, 10);
    assert.equal(view.items.length, 0);
    assert.equal(view.summary.total, 0);
  });

  it('starts a planned assessment with no paperwork and no window', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, { name: 'Scope the extranet' });
    assert.equal(item.status, 'planned');
    assert.equal(item.windowState, 'unscheduled');
    assert.equal(item.authorizationActive, false);
    assert.equal(item.assetCount, 0);
    assert.equal(item.kind, 'penetration_test');
  });

  it('names every gap when a status past planned is claimed without authorization', async () => {
    const { service, manager } = build();
    await assert.rejects(
      () => service.create(manager as never, 10, { name: 'Half a request', status: 'authorized' }),
      (error: Error) => {
        assert.match(error.message, /at least one asset in scope/);
        assert.match(error.message, /the authorization reference/);
        assert.match(error.message, /who authorized it/);
        assert.match(error.message, /the window start/);
        assert.match(error.message, /the window end/);
        return true;
      },
    );
  });

  it('derives an active authorization from the window, not from a stored flag', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, authorizedBody());
    assert.equal(item.windowState, 'open');
    assert.equal(item.authorizationActive, true);
    assert.equal(item.expiredAuthorization, false);
    assert.deepEqual(item.assets, [{ id: 100, name: 'www.example.com' }]);
  });

  it('marks a sanctioned engagement past its window as an expired authorization', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, authorizedBody({
      validFrom: iso(-40),
      validTo: iso(-2),
    }));
    assert.equal(item.windowState, 'closed');
    assert.equal(item.authorizationActive, false);
    assert.equal(item.expiredAuthorization, true);
  });

  it('flags an authorization that closes within seven days', async () => {
    const { service, manager } = build();
    const soon = await service.create(manager as never, 10, authorizedBody({ validTo: iso(3) }));
    const later = await service.create(manager as never, 10, authorizedBody({ name: 'Later', validTo: iso(20) }));
    assert.equal(soon.expiringSoon, true);
    assert.equal(later.expiringSoon, false);
  });

  it('refuses to skip a lifecycle step and refuses to reopen a finished record', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, { name: 'Quarterly scan' });
    await assert.rejects(
      () => service.update(manager as never, item.id, { status: 'in_progress' }),
      /cannot move from planned to in_progress/,
    );
    const sanctioned = await service.update(manager as never, item.id, authorizedBody());
    assert.equal(sanctioned.status, 'authorized');
    const running = await service.update(manager as never, item.id, { status: 'in_progress' });
    assert.equal(running.status, 'in_progress');
    const done = await service.update(manager as never, item.id, { status: 'completed' });
    assert.equal(done.status, 'completed');
    await assert.rejects(
      () => service.update(manager as never, item.id, { status: 'in_progress' }),
      /cannot move from completed to in_progress/,
    );
  });

  it('keeps a completed assessment in the ledger and lets a planned one go', async () => {
    const { service, manager, assessments } = build();
    const item = await service.create(manager as never, 10, authorizedBody());
    await service.update(manager as never, item.id, { status: 'in_progress' });
    await service.update(manager as never, item.id, { status: 'completed' });
    await assert.rejects(
      () => service.remove(manager as never, item.id),
      /cancel the engagement instead/,
    );
    assert.equal(assessments.rows.length, 1);

    const draft = await service.create(manager as never, 10, { name: 'Never ran' });
    await service.remove(manager as never, draft.id);
    assert.equal(assessments.rows.length, 1);
  });

  it('refuses an asset that belongs to another project', async () => {
    const { service, manager } = build();
    await assert.rejects(
      () => service.create(manager as never, 10, authorizedBody({ assetIds: [101] })),
      /Asset 101 does not belong to this project/,
    );
  });

  it('replaces the scope as a whole set instead of merging it', async () => {
    const { service, manager, links } = build();
    const item = await service.create(manager as never, 10, authorizedBody({ assetIds: [100, 102] }));
    assert.equal(item.assetCount, 2);
    const narrowed = await service.update(manager as never, item.id, { assetIds: [102] });
    assert.deepEqual(narrowed.assets.map((asset) => asset.id), [102]);
    assert.equal(links.rows.length, 1);
    assert.equal(links.rows[0].assetId, 102);
  });

  it('refuses to strip the scope from a sanctioned engagement', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, authorizedBody());
    await assert.rejects(
      () => service.update(manager as never, item.id, { assetIds: [] }),
      /at least one asset in scope/,
    );
  });

  it('records the team that performs the engagement', async () => {
    const { service, manager, assessorLinks } = build();
    const item = await service.create(manager as never, 10, authorizedBody({
      assessorUserIds: [4, 6],
    }));
    assert.deepEqual(item.assessors.map((user) => user.name), ['Ali Hassan', 'Sara Nabil']);
    assert.equal(assessorLinks.rows.length, 2);

    const narrowed = await service.update(manager as never, item.id, { assessorUserIds: [6] });
    assert.deepEqual(narrowed.assessors.map((user) => user.id), [6]);
    assert.equal(assessorLinks.rows.length, 1);

    // A status-only edit must not clear the team.
    const closed = await service.update(manager as never, item.id, { status: 'in_progress' });
    assert.equal(closed.assessors.length, 1);
  });

  it('refuses an assessor who is inactive or outside the department', async () => {
    const { service, manager } = build();
    await assert.rejects(
      () => service.create(manager as never, 10, authorizedBody({ assessorUserIds: [5] })),
      /active account/,
    );
    await assert.rejects(
      () => service.create(manager as never, 10, authorizedBody({ assessorUserIds: [4, 5] })),
      /active account/,
    );
  });

  it('rejects a window that starts after it ends', async () => {
    const { service, manager } = build();
    await assert.rejects(
      () => service.create(manager as never, 10, authorizedBody({ validFrom: iso(10), validTo: iso(1) })),
      /window cannot start after it ends/,
    );
  });

  it('stores a date-only window as the first and last UTC instant of those days', async () => {
    const { service, manager } = build();
    const item = await service.create(manager as never, 10, authorizedBody({
      validFrom: '2026-12-01',
      validTo: '2026-12-31',
    }));
    assert.equal(item.validFrom?.toISOString(), '2026-12-01T00:00:00.000Z');
    assert.equal(item.validTo?.toISOString(), '2026-12-31T23:59:59.999Z');
  });

  it('counts coverage across distinct assets and ignores a cancelled engagement', async () => {
    const { service, manager } = build();
    const first = await service.create(manager as never, 10, authorizedBody({ assetIds: [100] }));
    const second = await service.create(manager as never, 10, authorizedBody({ name: 'Second', assetIds: [100, 102] }));
    let summary = await service.summary(10);
    assert.equal(summary.coverage.totalAssets, 2);
    assert.equal(summary.coverage.coveredAssets, 2);
    assert.equal(summary.coverage.rate, 100);
    assert.equal(summary.active, 2);
    assert.equal(summary.authorized, 2);

    await service.update(manager as never, second.id, { status: 'cancelled' });
    summary = await service.summary(10);
    assert.equal(summary.coverage.coveredAssets, 1);
    assert.equal(summary.coverage.uncoveredAssets, 1);
    assert.equal(summary.coverage.rate, 50);
    assert.equal(summary.active, 1);
    assert.equal(summary.cancelled, 1);
    assert.equal(summary.authorized, 1);
    assert.ok(first.id);
  });

  it('offers only this project\'s assets for the scope picker', async () => {
    const { service, manager } = build();
    const view = await service.list(manager as never, 10);
    assert.deepEqual(view.options.assets.map((asset) => asset.id).sort(), [100, 102]);
  });

  it('refuses writes on an archived project but still lists the assessments', async () => {
    const archived = build('archived');
    await assert.rejects(
      () => archived.service.create(archived.manager as never, 10, { name: 'Too late' }),
      /archived project/,
    );
    const view = await archived.service.list(archived.manager as never, 10);
    assert.deepEqual(view.items, []);
  });

  it('hides another department project from a scoped viewer', async () => {
    const { service, manager } = build();
    await assert.rejects(() => service.list(manager as never, 11), /another department/);
  });

  it('audits create, update and delete', async () => {
    const { service, manager, auditActions } = build();
    const item = await service.create(manager as never, 10, { name: 'Temporary' });
    await service.update(manager as never, item.id, { name: 'Temporary, renamed' });
    await service.remove(manager as never, item.id);
    assert.deepEqual(auditActions, [
      'project.assessment.create',
      'project.assessment.update',
      'project.assessment.delete',
    ]);
  });
});

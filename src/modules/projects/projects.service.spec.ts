import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ProjectsService } from './projects.service';

type ProjectRow = {
  id: number;
  workspaceId: number;
  key: string;
  name: string;
  description: string | null;
  ownerUserId: number | null;
  smtpServerId?: number | null;
  status: 'active' | 'archived';
  folderId?: number | null;
  logoDataUrl?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};

function buildService(options: {
  rows?: ProjectRow[];
  assetCounts?: Map<number, number>;
  assetCount?: number;
  owner?: { id: number; workspaceId: number | null; role: string } | null;
  assetIds?: number[];
  exposure?: Record<string, unknown>;
  memberIds?: number[];
  memberUsers?: Array<{ id: number; username: string; displayName: string | null; isActive: boolean }>;
  assetRows?: Array<{
    id: number;
    name: string;
    url: string | null;
    ipAddress?: string | null;
    criticality?: string;
    status?: string;
    parentAssetId?: number | null;
  }>;
  findings?: Array<{ id: number; assetId: number; cveId: number; status: string; createdAt: Date }>;
  cves?: Array<{ id: number; cveId: string; severity: string; cvssScore: number | null }>;
  emailServers?: { assertUsable: (id: number, workspaceId: number) => Promise<void> };
} = {}) {
  const state = { rows: options.rows ?? [] };
  const projects = {
    find: async ({ where }: { where?: Partial<ProjectRow> } = {}) =>
      state.rows
        .filter((row) => (where?.workspaceId === undefined ? true : row.workspaceId === where.workspaceId))
        .sort((a, b) => a.name.localeCompare(b.name)),
    findOne: async ({ where }: { where: { id?: number; workspaceId?: number; key?: string } }) =>
      state.rows.find((row) =>
        (where.id === undefined || row.id === where.id)
        && (where.workspaceId === undefined || row.workspaceId === where.workspaceId)
        && (where.key === undefined || row.key === where.key)) ?? null,
    create: (row: Partial<ProjectRow>) => ({ ...row }),
    save: async (row: ProjectRow) => {
      const saved = {
        ...row,
        id: row.id ?? (state.rows.length ? Math.max(...state.rows.map((item) => item.id)) + 1 : 1),
        createdAt: row.createdAt ?? new Date(),
        updatedAt: new Date(),
      } as ProjectRow;
      const index = state.rows.findIndex((item) => item.id === saved.id);
      if (index >= 0) state.rows[index] = saved;
      else state.rows.push(saved);
      return saved;
    },
    delete: async (id: number) => {
      state.rows = state.rows.filter((row) => row.id !== id);
    },
    update: async (criteria: Partial<ProjectRow>, patch: Partial<ProjectRow>) => {
      let affected = 0;
      state.rows.forEach((row, index) => {
        if (criteria.folderId !== undefined && row.folderId !== criteria.folderId) return;
        state.rows[index] = { ...row, ...patch };
        affected += 1;
      });
      return { affected };
    },
  };
  const counts = options.assetCounts ?? new Map<number, number>();
  const assets = {
    count: async () => options.assetCount ?? 0,
    find: async ({ where }: { where?: { projectId?: number; id?: unknown } } = {}) => {
      // `overview()` reads the project's rows for the asset map; the trail tests
      // read a page of ids. Both shapes come from the same option bag.
      if (where?.id !== undefined && where?.projectId === undefined) return options.assetRows ?? [];
      if (options.assetRows?.length) return options.assetRows;
      return (options.assetIds ?? []).map((id) => ({ id, projectId: where?.projectId ?? null }));
    },
    createQueryBuilder: () => ({
      select: () => ({
        addSelect: () => ({
          where: () => ({
            groupBy: () => ({
              getRawMany: async () => [...counts.entries()].map(([projectId, count]) => ({
                projectId,
                count: String(count),
              })),
            }),
          }),
        }),
      }),
    }),
  };
  const users = {
    findOne: async () => options.owner ?? null,
    find: async () => options.memberUsers ?? [],
  };
  const memberships = {
    resolve: async () => null,
    forUser: async () => [],
    userIdsInWorkspace: async () => options.memberIds ?? [],
  };
  const folderState = { rows: [] as Array<{ id: number; workspaceId: number; name: string; position: number }> };
  const folders = {
    find: async ({ where }: { where?: { workspaceId?: number } } = {}) =>
      folderState.rows.filter((row) => (where?.workspaceId === undefined ? true : row.workspaceId === where.workspaceId)),
    findOne: async ({ where }: { where: { id?: number; workspaceId?: number; name?: string } }) =>
      folderState.rows.find((row) =>
        (where.id === undefined || row.id === where.id)
        && (where.workspaceId === undefined || row.workspaceId === where.workspaceId)
        && (where.name === undefined || row.name === where.name)) ?? null,
    create: (row: { workspaceId: number; name: string; position: number }) => ({ ...row }),
    save: async (row: { id?: number; workspaceId: number; name: string; position: number }) => {
      const saved = { ...row, id: row.id ?? folderState.rows.length + 1 };
      const index = folderState.rows.findIndex((item) => item.id === saved.id);
      if (index >= 0) folderState.rows[index] = saved;
      else folderState.rows.push(saved);
      return saved;
    },
    delete: async (criteria: { id: number }) => {
      folderState.rows = folderState.rows.filter((row) => row.id !== criteria.id);
    },
  };
  const cleared = { owners: 0, members: 0 };
  const projectOwners = {
    delete: async () => {
      cleared.owners += 1;
      return { affected: 0 };
    },
  };
  const projectMembers = {
    delete: async () => {
      cleared.members += 1;
      return { affected: 0 };
    },
  };
  return {
    service: new ProjectsService(
      projects as never,
      assets as never,
      { find: async () => options.findings ?? [] } as never,
      { find: async () => options.cves ?? [] } as never,
      users as never,
      memberships as never,
      folders as never,
      projectOwners as never,
      projectMembers as never,
      options.exposure as never,
      undefined,
      undefined,
      options.emailServers as never,
    ),
    state,
    cleared,
  };
}

const viewer = { id: 7, role: 'analyst', workspaceId: 3 };

test('creating a project requires a selected department', async () => {
  const { service } = buildService();
  await assert.rejects(
    () => service.create({ id: 1, role: 'admin', workspaceId: null }, { key: 'PAY', name: 'Payments' }),
    /Select a workspace/,
  );
});

test('project keys are normalised to upper case and scoped to the department', async () => {
  const { service, state } = buildService();
  const created = await service.create(viewer, { key: ' pay-gw ', name: ' Payment gateway ' });
  assert.equal(created.key, 'PAY-GW');
  assert.equal(created.name, 'Payment gateway');
  assert.equal(created.workspaceId, 3);
  assert.equal(created.ownerUserId, 7);
  assert.equal(state.rows.length, 1);
});

test('a duplicate key inside the same department is rejected', async () => {
  const { service } = buildService({
    rows: [{ id: 1, workspaceId: 3, key: 'PAY-GW', name: 'Payments', description: null, ownerUserId: 7, status: 'active' }],
  });
  await assert.rejects(
    () => service.create(viewer, { key: 'pay-gw', name: 'Another' }),
    /already exists/,
  );
});

test('listing is limited to the active department', async () => {
  const { service } = buildService({
    rows: [
      { id: 1, workspaceId: 3, key: 'A', name: 'Alpha', description: null, ownerUserId: 7, status: 'active' },
      { id: 2, workspaceId: 4, key: 'B', name: 'Beta', description: null, ownerUserId: 9, status: 'active' },
    ],
  });
  const rows = await service.list(viewer);
  assert.deepEqual(rows.map((row) => row.key), ['A']);
});

test('a project of another department is not readable or editable', async () => {
  const { service } = buildService({
    rows: [{ id: 5, workspaceId: 4, key: 'B', name: 'Beta', description: null, ownerUserId: 9, status: 'active' }],
  });
  await assert.rejects(() => service.get(viewer, 5), /another workspace/);
  await assert.rejects(() => service.update(viewer, 5, { name: 'Renamed' }), /another workspace/);
});

test('deleting a project with assets is refused', async () => {
  const { service } = buildService({
    rows: [{ id: 1, workspaceId: 3, key: 'A', name: 'Alpha', description: null, ownerUserId: 7, status: 'active' }],
    assetCount: 2,
  });
  await assert.rejects(() => service.remove(viewer, 1), /still holds 2 asset/);
});

test('archiving keeps the project and its assets', async () => {
  const { service } = buildService({
    rows: [{ id: 1, workspaceId: 3, key: 'A', name: 'Alpha', description: null, ownerUserId: 7, status: 'active' }],
    assetCounts: new Map([[1, 4]]),
  });
  const archived = await service.update(viewer, 1, { status: 'archived' });
  assert.equal(archived.status, 'archived');
  assert.equal(archived.assetCount, 4);
});

test('project exposure reads its summary and findings from one snapshot', async () => {
  const calls: Array<{ ids: number[]; workspaceId: number | null; pageSize?: number }> = [];
  const summary = {
    exposureScore: 420,
    band: 'medium',
    exposurePerAsset: 1.5,
    findings: { total: 2, confirmed: 1, possible: 1, bySeverity: {}, byStatus: {} },
    assets: { total: 1, atRisk: 1, byCriticality: {} },
    newThisWeek: 0,
    confirmedRate: 50,
    topAssets: [],
    topVulnerabilities: [],
    trend: [],
  };
  const page = { items: [{ cveId: 'CVE-2024-0001' }], total: 2, page: 1, pageSize: 20 };
  const exposure = {
    summaryAndFindings: async (query: { pageSize?: number }, ids: number[], workspaceId: number | null) => {
      calls.push({ ids, workspaceId, pageSize: query.pageSize });
      return { summary, findings: page };
    },
  };
  const { service } = buildService({
    rows: [{ id: 1, workspaceId: 3, key: 'A', name: 'Alpha', description: null, ownerUserId: 7, status: 'active' }],
    assetIds: [10, 11],
    exposure,
  });

  const result = await service.projectExposure(viewer, 1, { pageSize: 20 });

  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].ids, [10, 11]);
  assert.equal(calls[0].workspaceId, 3);
  assert.equal(calls[0].pageSize, 20);
  assert.equal(result.assets, 2);
  assert.equal(result.summary.exposureScore, 420);
  assert.equal(result.findings.total, 2);
});

test('the vulnerability history counts today, the week and the month separately', async () => {
  const now = new Date();
  const dayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const at = (daysAgo: number, hour = 1) => new Date(dayStart - daysAgo * 24 * 60 * 60 * 1000 + hour * 60 * 60 * 1000);

  const { service } = buildService({
    rows: [{ id: 3, workspaceId: 3, key: 'C', name: 'Gamma', description: null, ownerUserId: 7, status: 'active' }],
    assetIds: [20, 21],
    assetRows: [
      { id: 20, name: 'Live asset', url: 'https://live.example' },
      { id: 21, name: 'Paused asset', url: null, ipAddress: '10.0.0.9' },
    ],
    findings: [
      { id: 1, assetId: 20, cveId: 100, status: 'open', createdAt: at(0) },
      { id: 2, assetId: 21, cveId: 101, status: 'closed', createdAt: at(1) },
      { id: 3, assetId: 20, cveId: 102, status: 'open', createdAt: at(10) },
      { id: 4, assetId: 20, cveId: 103, status: 'open', createdAt: at(45) },
    ],
    cves: [
      { id: 100, cveId: 'CVE-2026-0001', severity: 'CRITICAL', cvssScore: 9.8 },
      { id: 101, cveId: 'CVE-2026-0002', severity: 'HIGH', cvssScore: 7.5 },
      { id: 102, cveId: 'CVE-2026-0003', severity: 'MEDIUM', cvssScore: 5.1 },
      { id: 103, cveId: 'CVE-2026-0004', severity: 'LOW', cvssScore: 2.0 },
    ],
  });

  const week = await service.vulnHistory(viewer, 3, 'week', 1, 10);
  assert.deepEqual(week.buckets.map((bucket) => [bucket.period, bucket.total]), [['today', 1], ['week', 2], ['month', 3]]);
  assert.equal(week.total, 2);
  assert.equal(week.bySeverity.critical, 1);
  assert.equal(week.bySeverity.high, 1);
  // Newest first, and a paused asset is still a discovery.
  assert.deepEqual(week.items.map((item) => item.cveId), ['CVE-2026-0001', 'CVE-2026-0002']);
  assert.equal(week.items[1].assetUrl, '10.0.0.9');
  assert.equal(week.items[0].severity, 'critical');
  assert.equal(week.items[1].status, 'closed');

  const today = await service.vulnHistory(viewer, 3, 'today', 1, 10);
  assert.equal(today.total, 1);
  assert.equal(today.bySeverity.medium, 0);

  const month = await service.vulnHistory(viewer, 3, 'month', 1, 10);
  assert.equal(month.total, 3);
  assert.equal(month.bySeverity.medium, 1);
  // The 45 day old finding is outside every window.
  assert.ok(!month.items.some((item) => item.cveId === 'CVE-2026-0004'));

  const paged = await service.vulnHistory(viewer, 3, 'month', 2, 2);
  assert.equal(paged.total, 3);
  assert.equal(paged.items.length, 1);
  assert.equal(paged.items[0].cveId, 'CVE-2026-0003');
});

test('the overview asset map nests children and never drops an asset', async () => {
  const summary = {
    exposureScore: 0,
    band: 'minimal',
    exposurePerAsset: 0,
    findings: { total: 0, confirmed: 0, possible: 0, bySeverity: {}, byStatus: {} },
    assets: { total: 0, atRisk: 0, byCriticality: {} },
    newThisWeek: 0,
    confirmedRate: 0,
    assetSeverity: [{ assetId: 10, name: 'root.test', url: 'https://root.test', critical: 0, high: 0, medium: 0, low: 0, total: 4, confirmed: 3 }],
    topAssets: [],
    topVulnerabilities: [],
    trend: [],
  };
  const exposure = {
    summary: async () => summary,
    findings: async () => ({ items: [], total: 0, page: 1, pageSize: 5 }),
  };
  const { service } = buildService({
    rows: [{ id: 4, workspaceId: 3, key: 'T', name: 'Tree', description: null, ownerUserId: 7, status: 'active' }],
    assetRows: [
      { id: 10, name: 'root.test', url: 'https://root.test', criticality: 'high', status: 'active', parentAssetId: null },
      { id: 11, name: 'child.root.test', url: 'https://child.root.test', criticality: 'medium', status: 'active', parentAssetId: 10 },
      { id: 12, name: 'orphan.test', url: null, criticality: 'low', status: 'suspended', parentAssetId: 99 },
      { id: 13, name: 'cycle-a.test', url: null, criticality: 'low', status: 'active', parentAssetId: 14 },
      { id: 14, name: 'cycle-b.test', url: null, criticality: 'low', status: 'active', parentAssetId: 13 },
    ],
    exposure,
  });

  const overview = await service.overview(viewer, 4);
  const roots = overview.assetTree;
  const names = roots.map((node) => node.name).sort();
  // The child is nested, the orphan and both cycle members are roots: nothing vanishes.
  assert.deepEqual(names, ['cycle-a.test', 'cycle-b.test', 'orphan.test', 'root.test']);
  const root = roots.find((node) => node.name === 'root.test')!;
  assert.equal(root.children.length, 1);
  assert.equal(root.children[0].name, 'child.root.test');
  assert.equal(root.findings, 4);
  assert.equal(root.confirmed, 3);
  const walked = new Set<number>();
  const walk = (node: (typeof roots)[number]) => {
    assert.ok(!walked.has(node.id), `asset ${node.id} must appear once`);
    walked.add(node.id);
    node.children.forEach(walk);
  };
  roots.forEach(walk);
  assert.equal(walked.size, 5, 'every asset must be reachable from a root');
});

test('a project without assets returns a complete exposure shape instead of nulls', async () => {
  const { service } = buildService({
    rows: [{ id: 2, workspaceId: 3, key: 'B', name: 'Beta', description: null, ownerUserId: 7, status: 'active' }],
    assetIds: [],
  });

  const result = await service.projectExposure(viewer, 2, {});

  assert.equal(result.assets, 0);
  assert.equal(result.summary.findings.total, 0);
  assert.equal(result.summary.band, 'minimal');
  assert.deepEqual(result.findings.items, []);
  assert.equal(result.findings.pageSize, 20);
});

test('project exposure cannot read another department project', async () => {
  const { service } = buildService({
    rows: [{ id: 5, workspaceId: 4, key: 'B', name: 'Beta', description: null, ownerUserId: 9, status: 'active' }],
  });
  await assert.rejects(() => service.projectExposure(viewer, 5, {}), /another workspace/);
});

test('owner candidates are the active members of the department', async () => {
  const { service } = buildService({
    memberIds: [7, 9, 12],
    memberUsers: [
      { id: 7, username: 'zara', displayName: 'Zara A', isActive: true },
      { id: 9, username: 'omar', displayName: 'Omar K', isActive: true },
      { id: 12, username: 'sara', displayName: null, isActive: true },
    ],
  });

  const result = await service.ownerCandidates(viewer);

  assert.deepEqual(result.map((row) => row.id).sort((a, b) => a - b), [7, 9, 12]);
  assert.equal(result.length, 3);
  assert.equal(result.find((row) => row.id === 9)?.displayName, 'Omar K');
  assert.equal(result.find((row) => row.id === 12)?.displayName, null);
});

test('owner candidates need a selected department', async () => {
  const { service } = buildService({ memberIds: [7], memberUsers: [{ id: 7, username: 'zara', displayName: null, isActive: true }] });
  assert.deepEqual(await service.ownerCandidates({ id: 1, role: 'admin', workspaceId: null }), []);
});

test('deleting a project clears its owner and member links first', async () => {
  const { service, cleared } = buildService({
    rows: [{ id: 3, workspaceId: 3, key: 'PAY', name: 'Payments', description: null, ownerUserId: 7, status: 'active' }],
    assetCount: 0,
  });

  await service.remove(viewer, 3);

  assert.deepEqual(cleared, { owners: 1, members: 1 });
});

test('a project keeps a validated logo data URL', async () => {
  const { service } = buildService();
  const logo = 'data:image/png;base64,AAAA';

  const created = await service.create(viewer, { key: 'PAY', name: 'Payments', logoDataUrl: logo });

  assert.equal(created.logoDataUrl, logo);
});

test('a logo that is not a PNG, JPEG or WebP data URL is rejected', async () => {
  const { service } = buildService();
  await assert.rejects(
    () => service.create(viewer, { key: 'PAY', name: 'Payments', logoDataUrl: 'https://example.gov/logo.png' }),
    /PNG, JPEG or WebP/,
  );
});

test('updating a project with a null logo clears it', async () => {
  const { service } = buildService({
    rows: [{
      id: 1,
      workspaceId: 3,
      key: 'PAY',
      name: 'Payments',
      description: null,
      ownerUserId: 7,
      status: 'active',
    }],
  });
  await service.update(viewer, 1, { logoDataUrl: 'data:image/webp;base64,BBBB' });
  const cleared = await service.update(viewer, 1, { logoDataUrl: null });
  assert.equal(cleared.logoDataUrl, null);
});

test('a project can select a named department SMTP server for finding alerts', async () => {
  const asserted: Array<{ id: number; workspaceId: number }> = [];
  const { service } = buildService({
    rows: [{
      id: 1,
      workspaceId: 3,
      key: 'PAY',
      name: 'Payments',
      description: null,
      ownerUserId: 7,
      smtpServerId: null,
      status: 'active',
    }],
    emailServers: {
      assertUsable: async (id, workspaceId) => {
        asserted.push({ id, workspaceId });
      },
    },
  });
  const selected = await service.update(viewer, 1, { smtpServerId: 42 });
  assert.equal(selected.smtpServerId, 42);
  assert.deepEqual(asserted, [{ id: 42, workspaceId: 3 }]);
  const cleared = await service.update(viewer, 1, { smtpServerId: null });
  assert.equal(cleared.smtpServerId, null);
});

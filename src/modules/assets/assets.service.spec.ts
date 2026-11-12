import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QueryFailedError } from 'typeorm';
import { AssetStatus } from '../../core/entities/asset.entity';
import { VulnStatus } from '../../core/entities/asset-vuln.entity';
import {
  ASSET_CREATED,
  ASSET_UPDATED,
  FINDING_UPDATED,
} from '../../core/events/resource-events';
import { AssetsService } from './assets.service';
import { exposureBand, exposureScore, findingRisk } from '../exposure/risk';

const scopeStub = {
  allowedAssetIds: async () => null,
  assertAsset: async () => {},
  addDirectAsset: async () => {},
};
const alertsStub = { notifyForAsset: async () => {} };
const cvesStub = {
  findOne: async () => ({
    id: 42,
    cveId: 'CVE-2026-123551',
    severity: 'CRITICAL',
    cvssScore: 9.8,
  }),
};

function buildAssetsService(
  assets: unknown,
  techDetect: unknown = {},
  matcher: unknown = {},
  events: unknown = {},
  tenantDb: unknown = {},
  activity: unknown = { record: async () => {} },
  alerts: unknown = alertsStub,
  scope: unknown = scopeStub,
  cves: unknown = cvesStub,
): AssetsService {
  return new AssetsService(
    assets as never,
    techDetect as never,
    matcher as never,
    events as never,
    tenantDb as never,
    activity as never,
    alerts as never,
    scope as never,
    cves as never,
    { assert: async () => undefined } as never,
  );
}

describe('AssetsService.listWithAssessment', () => {
  it('bulk-loads findings and techs, and shares repeated CPE match lookups', async () => {
    const assets = [
      { id: 1, status: 'active', criticality: 'medium', vendor: null, product: null, version: null },
      { id: 2, status: 'active', criticality: 'medium', vendor: null, product: null, version: null },
    ];
    let vulnBulkCalls = 0;
    let techBulkCalls = 0;
    let matchCalls = 0;
    const repository = {
      findAll: async () => assets,
      findVulnsForAssets: async (ids: number[]) => {
        vulnBulkCalls++;
        assert.deepEqual(ids, [1, 2]);
        return ids.map((assetId) => ({ assetId, cveId: 10, status: 'open', cve: { severity: 'HIGH' } }));
      },
      findTechsForAssets: async (ids: number[]) => {
        techBulkCalls++;
        return ids.map((assetId) => ({ assetId, matchable: true, vendor: 'vendor', product: 'product', version: '1.0' }));
      },
    };
    const matcher = {
      findMatchingCveIdsFor: async () => { matchCalls++; return [10]; },
    };
    const service = buildAssetsService(repository, {}, matcher);

    const result = await service.listWithAssessment();

    assert.equal(result.length, 2);
    assert.equal(vulnBulkCalls, 1);
    assert.equal(techBulkCalls, 1);
    assert.equal(matchCalls, 1);
    assert.equal(result[0].assessment.certainOpen, 1);
    assert.equal(result[1].assessment.certainOpen, 1);
  });

  it('scores an asset with the ADR-0001 model shared with the exposure page', async () => {
    const repository = {
      findAll: async () => [{ id: 1, status: 'active', criticality: 'critical', vendor: null, product: null, version: null }],
      findVulnsForAssets: async () => [{
        assetId: 1,
        cveId: 10,
        status: 'open',
        cve: { severity: 'CRITICAL', cvssScore: 9.8, published: null },
      }],
      findTechsForAssets: async () => [{ assetId: 1, matchable: true, vendor: 'vendor', product: 'product', version: '1.0' }],
    };
    const matcher = { findMatchingCveIdsFor: async () => [10] };
    const service = buildAssetsService(repository, {}, matcher);

    const [result] = await service.listWithAssessment();

    const weight = findingRisk({
      severity: 'CRITICAL',
      cvssScore: 9.8,
      published: null,
      status: 'open',
      confirmed: true,
      criticality: 'critical',
    }).weight;
    const expectedScore = exposureScore([weight]);
    assert.equal(result.assessment.score, expectedScore);
    assert.ok(expectedScore > 0 && expectedScore <= 1000);
    assert.equal(result.assessment.level, exposureBand(expectedScore) === 'minimal' ? 'none' : exposureBand(expectedScore));
  });

  it('loads one project through the scoped query instead of the whole department', async () => {
    let findAllCalls = 0;
    let projectCalls = 0;
    const repository = {
      findAll: async () => {
        findAllCalls += 1;
        return [];
      },
      findByProject: async (projectId: number) => {
        projectCalls += 1;
        assert.equal(projectId, 7);
        return [{ id: 1, status: 'active', criticality: 'medium', vendor: null, product: null, version: null, projectId: 7 }];
      },
      findVulnsForAssets: async () => [],
      findTechsForAssets: async () => [],
    };
    const matcher = { findMatchingCveIdsFor: async () => [] };
    const service = buildAssetsService(repository, {}, matcher);

    const result = await service.listWithAssessment(undefined, { projectId: 7 });

    assert.equal(result.length, 1);
    assert.equal(projectCalls, 1);
    assert.equal(findAllCalls, 0);
  });
});

describe('AssetsService resource events', () => {
  function eventHarness(repository: Record<string, unknown>) {
    const manager = { transaction: true };
    const published: Array<{ event: string; payload: unknown; manager: unknown }> = [];
    const activities: Array<{ input: unknown; manager: unknown }> = [];
    const events = {
      emitDurable: async (event: string, payload: unknown, eventManager: unknown) => {
        published.push({ event, payload, manager: eventManager });
      },
    };
    const dataSource = {
      transaction: async <T>(work: (transactionManager: unknown) => Promise<T>) => work(manager),
    };
    const activity = {
      record: async (input: unknown, activityManager?: unknown) => {
        activities.push({ input, manager: activityManager });
        return input;
      },
    };
    const matcher = {
      matchAsset: async () => ({ cveIds: [], pruned: 0, skipped: false }),
      findMatchingCveIdsFor: async () => [42],
    };
    const service = buildAssetsService(
      {
        findTechs: async () => [
          {
            id: 5,
            name: 'Nginx',
            vendor: 'f5',
            product: 'nginx',
            version: '1.26.2',
            confidence: 'certain',
            matchable: true,
          },
        ],
        ...repository,
      },
      {},
      matcher,
      events,
      dataSource,
      activity,
    );
    return { service, published, activities, manager };
  }

  it('commits asset.created before running post-create matching', async () => {
    const asset = {
      id: 17,
      name: 'portal.example',
      status: AssetStatus.ACTIVE,
      criticality: 'high',
    };
    const { service, published, activities, manager } = eventHarness({
      createAsset: async (_dto: unknown, transactionManager: unknown) => {
        assert.equal(transactionManager, manager);
        return asset;
      },
    });

    await service.create({ name: asset.name, criticality: asset.criticality });

    assert.deepEqual(published, [{
      event: ASSET_CREATED,
      payload: {
        assetId: 17,
        name: 'portal.example',
        status: AssetStatus.ACTIVE,
        criticality: 'high',
      },
      manager,
    }]);
    assert.ok(activities.some(({ input }) => (input as { action?: string }).action === 'asset.created'));
  });

  it('publishes asset.updated only with fields that actually changed', async () => {
    const current = {
      id: 17,
      name: 'portal.example',
      status: AssetStatus.ACTIVE,
      criticality: 'high',
      vendor: null,
      product: null,
      version: null,
      url: null,
      ipAddress: null,
    };
    const updated = { ...current, status: AssetStatus.SUSPENDED };
    const { service, published, activities } = eventHarness({
      findById: async () => current,
      updateAsset: async () => updated,
    });

    await service.update(17, { status: AssetStatus.SUSPENDED });

    assert.equal(published.length, 1);
    assert.equal(published[0].event, ASSET_UPDATED);
    assert.deepEqual(published[0].payload, {
      assetId: 17,
      name: 'portal.example',
      status: AssetStatus.SUSPENDED,
      criticality: 'high',
      changedFields: ['status'],
    });
    assert.ok(activities.some(({ input }) => (input as { action?: string }).action === 'asset.suspended'));
  });

  it('publishes finding.updated with triage changes and skips no-op writes', async () => {
    const row = {
      id: 91,
      assetId: 17,
      cveId: 42,
      status: VulnStatus.OPEN,
      notes: null,
    };
    const { service, published, activities } = eventHarness({
      findById: async () => ({ id: 17, name: 'portal.example' }),
      findVulnById: async () => row,
      saveVuln: async (value: unknown) => value,
    });

    await service.updateVuln(91, { status: VulnStatus.TRIAGED });
    await service.updateVuln(91, { status: VulnStatus.TRIAGED });

    assert.equal(published.length, 1);
    assert.equal(published[0].event, FINDING_UPDATED);
    assert.deepEqual(published[0].payload, {
      findingId: 91,
      assetId: 17,
      vulnerabilityId: 42,
      status: VulnStatus.TRIAGED,
      assetName: 'portal.example',
      assetUrl: null,
      cveId: 'CVE-2026-123551',
      severity: 'CRITICAL',
      cvssScore: 9.8,
      technology: 'Nginx',
      technologyVendor: 'f5',
      technologyProduct: 'nginx',
      technologyVersion: '1.26.2',
      confidence: 'certain',
      certainty: 'confirmed',
      changedFields: ['status'],
    });
    assert.ok(activities.some(({ input }) => (input as { action?: string }).action === 'finding.updated'));
  });
});

describe('AssetsService activity history', () => {
  it('records technology version changes in the same transaction as the version update', async () => {
    const manager = {};
    const activity: unknown[] = [];
    const tech = { id: 5, assetId: 17, name: 'Nginx', vendor: 'F5', product: 'Nginx', version: '1.24.0' };
    const asset = { id: 17, name: 'portal.example' };
    const repository = {
      findTechById: async (_id: number, transactionManager: unknown) => { assert.equal(transactionManager, manager); return tech; },
      updateTechVersion: async (_id: number, version: string | null, transactionManager: unknown) => { assert.equal(transactionManager, manager); tech.version = version; },
      findById: async (_id: number, transactionManager?: unknown) => { if (transactionManager) assert.equal(transactionManager, manager); return asset; },
    };
    const dataSource = { transaction: async <T>(work: (transactionManager: unknown) => Promise<T>) => work(manager) };
    const service = buildAssetsService(
      repository,
      {},
      { matchAsset: async () => ({ cveIds: [], pruned: 0, skipped: false }) },
      {},
      dataSource,
      { record: async (input: unknown, transactionManager?: unknown) => { activity.push({ input, manager: transactionManager }); } },
    );

    const result = await service.updateTech(17, 5, { version: '1.26.2' });

    assert.equal(result.tech.version, '1.26.2');
    assert.deepEqual(activity, [{
      input: {
        assetId: 17,
        assetName: 'portal.example',
        category: 'technology',
        action: 'technology.version.updated',
        outcome: 'success',
        details: { technology: { name: 'Nginx', vendor: 'F5', product: 'Nginx' }, versionBefore: '1.24.0', versionAfter: '1.26.2' },
      },
      manager,
    }]);
  });

  it('records added, removed, and version-changed technologies after successful detection', async () => {
    const manager = {};
    const activity: Array<{ input: unknown; manager?: unknown }> = [];
    const runs: Array<{ assetId: number; status: string; count: number; startedAt: Date; errorType: string | null; manager: unknown }> = [];
    const before = [{ id: 2, assetId: 17, name: 'Nginx', vendor: 'f5', product: 'nginx', version: '1.24.0', confidence: 'certain', matchable: true }];
    const after = [
      { id: 3, assetId: 17, name: 'Nginx', vendor: 'f5', product: 'nginx', version: '1.26.2', confidence: 'certain', matchable: true },
      { id: 4, assetId: 17, name: 'WordPress', vendor: 'wordpress', product: 'wordpress', version: '6.6.1', confidence: 'tentative', matchable: true },
    ];
    const repository = {
      findById: async () => ({ id: 17, name: 'portal.example', url: 'https://portal.example.test' }),
      findTechs: async () => before,
      replaceTechs: async (_id: number, _detected: unknown[], transactionManager: unknown) => { assert.equal(transactionManager, manager); return after; },
      recordDetection: async (
        assetId: number,
        status: string,
        techs: unknown[],
        startedAt: Date,
        errorType: string | null,
        transactionManager: unknown,
      ) => {
        runs.push({ assetId, status, count: techs.length, startedAt, errorType, manager: transactionManager });
        return { id: 1 };
      },
    };
    const dataSource = { transaction: async <T>(work: (transactionManager: unknown) => Promise<T>) => work(manager) };
    const service = buildAssetsService(
      repository,
      { detect: async () => after },
      { matchAsset: async () => ({ cveIds: [], pruned: 0, skipped: false }) },
      {},
      dataSource,
      { record: async (input: unknown, transactionManager?: unknown) => { activity.push({ input, manager: transactionManager }); } },
    );

    await service.detectExisting(17);

    const history = activity.find((entry) => (entry.input as { action?: string }).action === 'technology.detection.completed') as { input: { details: Record<string, unknown> }; manager: unknown };
    assert.equal(history.manager, manager);
    const details = history.input.details as { detectedCount: number; added: { name: string }[]; removed: { name: string }[]; changed: { technology: { name: string }; changes: Record<string, { before: string; after: string }> }[] };
    assert.equal(details.detectedCount, 2);
    assert.deepEqual(details.added.map((item) => item.name), ['WordPress']);
    assert.deepEqual(details.removed, []);
    assert.equal(details.changed[0].technology.name, 'Nginx');
    assert.deepEqual(details.changed[0].changes.version, { before: '1.24.0', after: '1.26.2' });
    // The run and its observations are written in the same transaction as the swap.
    assert.equal(runs.length, 1);
    assert.equal(runs[0].assetId, 17);
    assert.equal(runs[0].status, 'succeeded');
    assert.equal(runs[0].count, 2);
    assert.equal(runs[0].errorType, null);
    assert.equal(runs[0].manager, manager);
    assert.ok(runs[0].startedAt instanceof Date);
  });

  it('records a failed detection run without touching the known inventory', async () => {
    const before = [{ id: 2, assetId: 17, name: 'Nginx', vendor: 'f5', product: 'nginx', version: '1.24.0', confidence: 'certain', matchable: true }];
    const runs: Array<{ status: string; count: number; errorType: string | null }> = [];
    const activity: Array<{ input: unknown }> = [];
    const repository = {
      findById: async () => ({ id: 17, name: 'portal.example', url: 'https://portal.example.test' }),
      findTechs: async () => before,
      recordDetection: async (_id: number, status: string, techs: unknown[], _startedAt: Date, errorType: string | null) => {
        runs.push({ status, count: techs.length, errorType });
        return { id: 2 };
      },
    };
    const service = buildAssetsService(
      repository,
      { detect: async () => { throw new TypeError('navigation failed'); } },
      { matchAsset: async () => ({ cveIds: [], pruned: 0, skipped: false }) },
      {},
      { transaction: async <T>(work: (transactionManager: unknown) => Promise<T>) => work({}) },
      { record: async (input: unknown) => { activity.push({ input }); } },
    );

    const result = await service.detectExisting(17);

    assert.equal(result.techs, before, 'a failed detection returns the inventory it kept');
    assert.deepEqual(runs, [{ status: 'failed', count: 0, errorType: 'TypeError' }]);
    const actions = activity.map((entry) => (entry.input as { action?: string }).action);
    assert.ok(actions.includes('technology.detection.failed'));
    assert.ok(!actions.includes('technology.detection.completed'));
  });
});

describe('AssetsService.create', () => {
  it('maps a duplicate asset name in the same workspace to a conflict', async () => {
    const duplicate = new QueryFailedError('INSERT', [], new Error('duplicate key'));
    (duplicate as unknown as { driverError: { code: string } }).driverError = { code: '23505' };
    const repository = {
      createAsset: async () => { throw duplicate; },
    };
    const service = buildAssetsService(
      repository,
      {},
      {},
      {},
      { transaction: async <T>(work: (manager: unknown) => Promise<T>) => work({}) },
    );
    await assert.rejects(
      service.create({ name: 'duplicate.example' } as never),
      /already exists in this workspace/,
    );
  });
});
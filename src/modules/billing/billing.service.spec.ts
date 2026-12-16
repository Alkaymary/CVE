import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { BillingService } from './billing.service';

interface OverviewRow {
  id: number;
  name: string;
  assetCount: number;
  findings: number;
  userCount: number;
  schemaName: string | null;
}

const LIMITS = {
  maxWorkspaces: 1,
  maxAssets: 100,
  maxFindings: 500,
  maxMembers: 3,
  maxScans: 200,
  maxSmtpServers: 1,
  maxEmailSends: 500,
};

const DEFAULT_PLANS = [
  { code: 'free', name: 'Free', priceMonthly: 0, currency: 'USD', custom: false, trialDays: 0, features: [], limits: LIMITS, active: true },
  { code: 'pro', name: 'Pro', priceMonthly: 49, currency: 'USD', custom: false, trialDays: 14, features: [], limits: { ...LIMITS, maxAssets: 2500 }, active: true },
];

function build(options: {
  exists?: boolean;
  overview?: OverviewRow[];
  rows?: Array<Record<string, any>>;
  plans?: typeof DEFAULT_PLANS;
} = {}) {
  const saved: Array<Record<string, unknown>> = [];
  const savedPlans: Array<Record<string, unknown>> = [];
  const rows = options.rows ?? [];
  const plans = options.plans ?? DEFAULT_PLANS;

  const repo = {
    find: async (query?: { where?: { status?: string } }) => {
      const status = query?.where?.status;
      return status ? rows.filter((row) => row.status === status) : rows;
    },
    findOne: async (query: { where: { workspaceId?: number; id?: number } }) =>
      rows.find(
        (row) =>
          (query.where.workspaceId !== undefined && row.workspaceId === query.where.workspaceId) ||
          (query.where.id !== undefined && row.id === query.where.id),
      ) ?? null,
    create: (value: Record<string, unknown>) => ({ ...value }),
    save: async (value: Record<string, any>) => {
      saved.push(value);
      return value;
    },
  };
  const plansRepo = {
    find: async () => plans,
    findOne: async (query: { where: { code: string } }) =>
      plans.find((plan) => plan.code === query.where.code) ?? null,
    create: (value: Record<string, unknown>) => ({ ...value }),
    save: async (value: Record<string, any>) => {
      savedPlans.push(value);
      const index = plans.findIndex((plan) => plan.code === value.code);
      if (index >= 0) Object.assign(plans[index], value);
      else (plans as Array<Record<string, unknown>>).push(value);
      return value;
    },
  };
  let versionId = 0;
  const versionsRepo = {
    find: async () => [],
    create: (value: Record<string, unknown>) => ({ ...value }),
    save: async (value: Record<string, unknown>) => {
      versionId += 1;
      return { ...value, id: versionId };
    },
  };
  const emptyRepo = { find: async () => [] };
  const workspaces = {
    exists: async () => options.exists ?? true,
    overview: async () => options.overview ?? [],
  };
  const audit = { record: async () => undefined };
  const provider = { name: 'manual', supportsCheckout: false };
  const db = { query: async () => [{ count: 0 }] };

  const service = new BillingService(
    repo as never,
    plansRepo as never,
    versionsRepo as never,
    emptyRepo as never,
    emptyRepo as never,
    workspaces as never,
    audit as never,
    provider as never,
    db as never,
  );
  return { service, saved, savedPlans, rows };
}

test('assign rejects an unknown plan', async () => {
  const { service } = build();
  await assert.rejects(() => service.assign(1, 'gold', { id: 1, username: 'admin' }), BadRequestException);
});

test('assign rejects an unknown workspace', async () => {
  const { service } = build({ exists: false });
  await assert.rejects(() => service.assign(99, 'pro', { id: 1, username: 'admin' }), NotFoundException);
});

test('assign starts a trial when the plan has trial days', async () => {
  const { service, saved } = build({
    overview: [{ id: 1, name: 'Dept', assetCount: 0, findings: 0, userCount: 0, schemaName: null }],
  });
  const view = await service.assign(1, 'pro', { id: 1, username: 'admin' });
  assert.equal(view.planCode, 'pro');
  assert.equal(view.status, 'trialing');
  assert.ok(view.trialEndsAt instanceof Date);
  assert.equal(saved.length, 1);
});

test('assign activates immediately for a plan without a trial', async () => {
  const { service } = build({
    overview: [{ id: 1, name: 'Dept', assetCount: 0, findings: 0, userCount: 0, schemaName: null }],
  });
  const view = await service.assign(1, 'free', { id: 1, username: 'admin' });
  assert.equal(view.status, 'active');
  assert.equal(view.trialEndsAt, null);
});

test('usage measures real totals and flags over-limit workspaces', async () => {
  const { service } = build({
    overview: [
      { id: 1, name: 'A', assetCount: 50, findings: 10, userCount: 2, schemaName: null },
      { id: 2, name: 'B', assetCount: 150, findings: 5, userCount: 2, schemaName: null },
    ],
  });
  const report = await service.usage();
  assert.equal(report.totals.workspaces, 2);
  assert.equal(report.totals.assets, 200);
  assert.equal(report.workspaces[0].planCode, 'free');
  assert.equal(report.workspaces[0].allowed, true);
  assert.equal(report.workspaces[1].allowed, false);
  assert.deepEqual(report.workspaces[1].violations, [{ metric: 'assets', used: 150, limit: 100 }]);
});

test('subscriptions fall back to the free plan when no row exists', async () => {
  const { service } = build({
    overview: [{ id: 3, name: 'C', assetCount: 0, findings: 0, userCount: 0, schemaName: null }],
  });
  const list = await service.subscriptions();
  assert.equal(list[0].planCode, 'free');
  assert.equal(list[0].assigned, false);
});

test('plans include database rows and catalog defaults', async () => {
  const { service } = build({
    plans: [
      ...DEFAULT_PLANS,
      { code: 'growth', name: 'Growth', priceMonthly: 99, currency: 'USD', custom: false, trialDays: 0, features: [], limits: { ...LIMITS, maxAssets: 10000 }, active: true },
    ],
  });
  const plans = await service.plans();
  const codes = plans.map((plan) => plan.code);
  assert.ok(codes.includes('growth'));
  assert.ok(codes.includes('enterprise'));
});

test('createPlan stores a custom plan and returns it', async () => {
  const { service, savedPlans } = build();
  const plan = await service.createPlan(
    { code: 'growth', name: 'Growth', priceMonthly: 99, limits: { maxAssets: 10000, maxScans: null } },
    { id: 1, username: 'admin' },
  );
  assert.equal(plan.code, 'growth');
  assert.equal(plan.limits.maxAssets, 10000);
  assert.equal(plan.limits.maxScans, null);
  assert.equal(plan.limits.maxFindings, null);
  assert.equal(savedPlans.length, 1);
  assert.equal(savedPlans[0].code, 'growth');
});

test('createPlan rejects duplicates, bad codes and bad prices', async () => {
  const { service } = build();
  await assert.rejects(
    () => service.createPlan({ code: 'free', name: 'Free 2' }, { id: 1, username: 'admin' }),
    ConflictException,
  );
  await assert.rejects(
    () => service.createPlan({ code: 'Bad Code', name: 'X' }, { id: 1, username: 'admin' }),
    BadRequestException,
  );
  await assert.rejects(
    () => service.createPlan({ code: 'ok', name: 'X', priceMonthly: -1 }, { id: 1, username: 'admin' }),
    BadRequestException,
  );
  await assert.rejects(
    () => service.createPlan({ code: 'ok', name: '', trialDays: 400 }, { id: 1, username: 'admin' }),
    BadRequestException,
  );
});

test('setLimits rejects unknown keys and unknown plans', async () => {
  const { service } = build();
  await assert.rejects(
    () => service.setLimits('free', { maxPlanets: 3 }, { id: 1, username: 'admin' }),
    BadRequestException,
  );
  await assert.rejects(
    () => service.setLimits('gold', { maxAssets: 300 }, { id: 1, username: 'admin' }),
    NotFoundException,
  );
});

test('setLimits persists the merged limits', async () => {
  const { service, savedPlans } = build();
  const plan = await service.setLimits('free', { maxAssets: 400, maxEmailSends: null }, { id: 1, username: 'admin' });
  assert.equal(savedPlans.length, 1);
  assert.equal(plan.limits.maxAssets, 400);
  assert.equal(plan.limits.maxEmailSends, null);
  assert.equal(plan.limits.maxFindings, 500);
});

test('setLimits materializes a catalog plan missing from the database', async () => {
  const { service, savedPlans } = build({ plans: [] });
  const plan = await service.setLimits('free', { maxAssets: 250 }, { id: 1, username: 'admin' });
  assert.equal(plan.code, 'free');
  assert.equal(plan.limits.maxAssets, 250);
  assert.ok(savedPlans.length >= 1);
  assert.equal(savedPlans[0].code, 'free');
});

test('updatePlan edits name, price and limits together', async () => {
  const { service } = build();
  const plan = await service.updatePlan(
    'free',
    { name: 'Free Plus', priceMonthly: 9, custom: false, limits: { maxMembers: 10 } },
    { id: 1, username: 'admin' },
  );
  assert.equal(plan.name, 'Free Plus');
  assert.equal(plan.priceMonthly, 9);
  assert.equal(plan.limits.maxMembers, 10);
});

test('updatePlan toggles active availability', async () => {
  const { service } = build();
  const disabled = await service.updatePlan('pro', { active: false }, { id: 1, username: 'admin' });
  assert.equal(disabled.active, false);
  const enabled = await service.updatePlan('pro', { active: true }, { id: 1, username: 'admin' });
  assert.equal(enabled.active, true);
});

test('createPlan can start inactive', async () => {
  const { service, savedPlans } = build({ plans: [] });
  const plan = await service.createPlan(
    { code: 'growth', name: 'Growth', priceMonthly: 29, active: false },
    { id: 1, username: 'admin' },
  );
  assert.equal(plan.active, false);
  assert.equal(savedPlans[0].active, false);
});

test('updatePlan rejects empty patches and bad names', async () => {
  const { service } = build();
  await assert.rejects(
    () => service.updatePlan('free', {}, { id: 1, username: 'admin' }),
    BadRequestException,
  );
  await assert.rejects(
    () => service.updatePlan('free', { name: '' }, { id: 1, username: 'admin' }),
    BadRequestException,
  );
  await assert.rejects(
    () => service.updatePlan('missing', { name: 'X' }, { id: 1, username: 'admin' }),
    NotFoundException,
  );
});

test('transition refuses a move the state machine does not allow', async () => {
  const { service } = build({
    rows: [{ id: 5, workspaceId: 1, planCode: 'pro', status: 'canceled', trialEndsAt: null, periodEnd: null }],
  });
  await assert.rejects(
    () => service.transition(5, 'active', { id: 1, username: 'admin' }),
    BadRequestException,
  );
});

test('transition activates a trialing subscription', async () => {
  const { service } = build({
    rows: [{ id: 5, workspaceId: 1, planCode: 'pro', status: 'trialing', trialEndsAt: new Date(), periodEnd: null }],
  });
  const view = await service.transition(5, 'active', { id: 1, username: 'admin' });
  assert.equal(view.status, 'active');
});

test('transition cancels an active subscription and stamps the date', async () => {
  const { service } = build({
    rows: [{ id: 5, workspaceId: 1, planCode: 'pro', status: 'active', trialEndsAt: null, periodEnd: null }],
  });
  const view = await service.transition(5, 'canceled', { id: 1, username: 'admin' }, 'customer_request');
  assert.equal(view.status, 'canceled');
  assert.ok(view.canceledAt instanceof Date);
});

test('transition rejects an unknown subscription', async () => {
  const { service } = build();
  await assert.rejects(
    () => service.transition(99, 'canceled', { id: 1, username: 'admin' }),
    NotFoundException,
  );
});

test('settle expires trials, marks unpaid periods past_due and cancels dunning', async () => {
  const now = new Date('2026-06-01T00:00:00Z');
  const { service } = build({
    rows: [
      { id: 1, workspaceId: 1, planCode: 'pro', status: 'trialing', trialEndsAt: new Date('2026-05-01T00:00:00Z'), periodEnd: null },
      { id: 2, workspaceId: 2, planCode: 'pro', status: 'active', trialEndsAt: null, periodEnd: new Date('2026-05-31T00:00:00Z') },
      { id: 3, workspaceId: 3, planCode: 'pro', status: 'past_due', trialEndsAt: null, periodEnd: new Date('2026-05-01T00:00:00Z') },
    ],
  });
  const result = await service.settle(now);
  assert.equal(result.trialsExpired, 1);
  assert.equal(result.pastDue, 1);
  assert.equal(result.canceled, 1);
});

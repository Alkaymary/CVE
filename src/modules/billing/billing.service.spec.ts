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
  { code: 'free', name: 'Free', priceMonthly: 0, currency: 'USD', custom: false, features: [], limits: LIMITS, active: true },
  { code: 'pro', name: 'Pro', priceMonthly: 49, currency: 'USD', custom: false, features: [], limits: { ...LIMITS, maxAssets: 2500 }, active: true },
];

function build(options: {
  exists?: boolean;
  overview?: OverviewRow[];
  rows?: unknown[];
  plans?: typeof DEFAULT_PLANS;
} = {}) {
  const saved: Array<Record<string, unknown>> = [];
  const savedPlans: Array<Record<string, unknown>> = [];
  const plans = options.plans ?? DEFAULT_PLANS;
  const repo = {
    find: async () => options.rows ?? [],
    findOne: async () => null,
    create: (value: Record<string, unknown>) => ({ ...value }),
    save: async (value: Record<string, unknown>) => {
      saved.push(value);
      return { ...value, status: 'active', provider: 'manual' };
    },
  };
  const plansRepo = {
    find: async () => plans,
    findOne: async (query: { where: { code: string } }) =>
      plans.find((plan) => plan.code === query.where.code) ?? null,
    create: (value: Record<string, unknown>) => ({ ...value }),
    save: async (value: Record<string, unknown>) => {
      savedPlans.push(value);
      return value;
    },
  };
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
    workspaces as never,
    audit as never,
    provider as never,
    db as never,
  );
  return { service, saved, savedPlans };
}

test('assign rejects an unknown plan', async () => {
  const { service } = build();
  await assert.rejects(() => service.assign(1, 'gold', { id: 1, username: 'admin' }), BadRequestException);
});

test('assign rejects an unknown workspace', async () => {
  const { service } = build({ exists: false });
  await assert.rejects(() => service.assign(99, 'pro', { id: 1, username: 'admin' }), NotFoundException);
});

test('assign persists one active subscription', async () => {
  const { service, saved } = build({
    overview: [{ id: 1, name: 'Dept', assetCount: 0, findings: 0, userCount: 0, schemaName: null }],
  });
  const view = await service.assign(1, 'pro', { id: 1, username: 'admin' });
  assert.equal(view.planCode, 'pro');
  assert.equal(view.assigned, true);
  assert.equal(saved.length, 1);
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
      { code: 'growth', name: 'Growth', priceMonthly: 99, currency: 'USD', custom: false, features: [], limits: { ...LIMITS, maxAssets: 10000 }, active: true },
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
    () => service.createPlan({ code: 'ok', name: '' }, { id: 1, username: 'admin' }),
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

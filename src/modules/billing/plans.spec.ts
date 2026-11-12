import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLANS, defaultPlan, isPlanCode, planByCode } from './plans';

test('the catalog has unique codes and the free plan as the default', () => {
  const codes = PLANS.map((plan) => plan.code);
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(defaultPlan().code, 'free');
});

test('every plan declares limits and a price', () => {
  for (const plan of PLANS) {
    assert.ok(plan.limits, `${plan.code} is missing limits`);
    assert.equal(typeof plan.priceMonthly, 'number');
    assert.ok(plan.priceMonthly >= 0);
    assert.ok(plan.features.length > 0);
  }
});

test('plan lookup rejects unknown codes', () => {
  assert.equal(planByCode('nope'), null);
  assert.equal(isPlanCode('nope'), false);
  assert.equal(planByCode('pro')?.code, 'pro');
  assert.equal(isPlanCode('enterprise'), true);
});

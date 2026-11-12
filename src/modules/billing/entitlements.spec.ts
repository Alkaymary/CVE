import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateEntitlements } from './entitlements';
import { planByCode } from './plans';

const empty = { workspaces: 0, assets: 0, findings: 0, members: 0, scans: 0, smtpServers: 0, emailSends: 0 };

test('usage at or below the limits is allowed', () => {
  const free = planByCode('free');
  assert.ok(free);
  const result = evaluateEntitlements(free, {
    workspaces: 1,
    assets: 100,
    findings: 500,
    members: 3,
    scans: 200,
    smtpServers: 1,
    emailSends: 500,
  });
  assert.equal(result.allowed, true);
  assert.deepEqual(result.violations, []);
});

test('a metric above its limit is reported by name', () => {
  const free = planByCode('free');
  assert.ok(free);
  const result = evaluateEntitlements(free, { ...empty, workspaces: 1, assets: 101 });
  assert.equal(result.allowed, false);
  assert.deepEqual(result.violations, [{ metric: 'assets', used: 101, limit: 100 }]);
});

test('scan, SMTP and email limits are enforced', () => {
  const free = planByCode('free');
  assert.ok(free);
  const result = evaluateEntitlements(free, {
    ...empty,
    workspaces: 1,
    scans: 201,
    smtpServers: 2,
    emailSends: 501,
  });
  assert.equal(result.allowed, false);
  assert.deepEqual(result.violations.map((item) => item.metric).sort(), ['emailSends', 'scans', 'smtpServers']);
});

test('null limits mean unlimited', () => {
  const enterprise = planByCode('enterprise');
  assert.ok(enterprise);
  const result = evaluateEntitlements(enterprise, {
    workspaces: 999,
    assets: 1_000_000_000,
    findings: 1_000_000_000,
    members: 1_000_000_000,
    scans: 1_000_000_000,
    smtpServers: 1_000_000_000,
    emailSends: 1_000_000_000,
  });
  assert.equal(result.allowed, true);
});

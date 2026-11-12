import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HttpException } from '@nestjs/common';
import { EntitlementsService } from './entitlements.service';

const LIMITS = {
  maxWorkspaces: 1,
  maxAssets: 2,
  maxFindings: 500,
  maxMembers: 3,
  maxScans: 200,
  maxSmtpServers: 1,
  maxEmailSends: 500,
};

function usage(assets: number) {
  return { workspaces: 1, assets, findings: 0, members: 1, scans: 0, smtpServers: 0, emailSends: 0 };
}

function build(report: unknown) {
  const billing = { usageFor: async () => report };
  return new EntitlementsService(billing as never);
}

test('allows a write that stays within the limit', async () => {
  const service = build({ planCode: 'free', limits: LIMITS, usage: usage(1) });
  await service.assert(1, 'assets');
});

test('refuses a write that would exceed the limit with 402', async () => {
  const service = build({ planCode: 'free', limits: LIMITS, usage: usage(2) });
  await assert.rejects(
    () => service.assert(1, 'assets'),
    (error: unknown) => {
      assert.ok(error instanceof HttpException);
      assert.equal(error.getStatus(), 402);
      const body = error.getResponse() as Record<string, unknown>;
      assert.equal(body.metric, 'assets');
      assert.equal(body.limit, 2);
      assert.equal(body.used, 2);
      return true;
    },
  );
});

test('an unlimited limit never refuses', async () => {
  const service = build({ planCode: 'enterprise', limits: { ...LIMITS, maxAssets: null }, usage: usage(1_000_000) });
  await service.assert(1, 'assets');
});

test('no department context is not limited', async () => {
  const service = build(null);
  await service.assert(null, 'assets');
});

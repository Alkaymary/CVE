import assert from 'node:assert/strict';
import { it } from 'node:test';
import { ScanPolicy } from './scan-policy';

const profile = { mode: 'passive' as const, scopePath: '/', excludedPaths: ['/admin'], maxPages: 10, maxDurationSeconds: 60, activeRules: [] };

it('allows only the authorized origin and blocks mutating paths', () => {
  const policy = new ScanPolicy('https://example.test/app', profile, ['https://example.test']);
  assert.equal(policy.allows('https://example.test/app'), true);
  assert.equal(policy.allows('https://example.test/logout'), false);
  assert.equal(policy.allows('https://example.test/delete?id=1'), false);
  assert.equal(policy.allows('https://example.test/admin/users'), false);
  assert.equal(policy.allows('https://other.test/app'), false);
  assert.equal(policy.allows('https://example.test/app?a=1'), true);
});

it('rejects an unauthorized origin before a scan can start', () => {
  assert.throws(() => new ScanPolicy('http://127.0.0.1:3000', profile, ['https://example.test']), /not in DAST_ALLOWED_ORIGINS/);
});

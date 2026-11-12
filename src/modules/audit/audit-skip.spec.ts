import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAuditNoisePath } from './audit-skip';

test('poll endpoints are skipped even with query strings', () => {
  assert.equal(isAuditNoisePath('/api/cvefeed/runs?limit=12'), true);
  assert.equal(isAuditNoisePath('/api/cvefeed/runs'), true);
  assert.equal(isAuditNoisePath('/api/sync/status'), true);
  assert.equal(isAuditNoisePath('/api/sync/status?fresh=1'), true);
  assert.equal(isAuditNoisePath('/api/sync/runs?limit=12'), true);
  assert.equal(isAuditNoisePath('/api/redhat/runs'), true);
  assert.equal(isAuditNoisePath('/api/projects/alerts'), true);
  assert.equal(isAuditNoisePath('/api/cves?page=1&pageSize=20&search=sdw&sort=risk'), true);
  assert.equal(isAuditNoisePath('/api/cves'), true);
});

test('neighbouring sync and feed routes stay auditable', () => {
  assert.equal(isAuditNoisePath('/api/cvefeed/status'), false);
  assert.equal(isAuditNoisePath('/api/cvefeed/runs/1'), false);
  assert.equal(isAuditNoisePath('/api/redhat/status'), false);
  assert.equal(isAuditNoisePath('/api/sync/nvd'), false);
  assert.equal(isAuditNoisePath('/api/cves/stats'), false);
  assert.equal(isAuditNoisePath('/api/cves/CVE-2024-1234'), false);
  assert.equal(isAuditNoisePath('/api/assets'), false);
  assert.equal(isAuditNoisePath(''), false);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isTenantDataPath } from './tenant-routes';

test('department data routes require a grant', () => {
  for (const path of ['/api/assets', '/api/assets/42', '/api/assets?projectId=3', '/api/projects/7', '/api/topology', '/api/exposure', '/api/reports/12']) {
    assert.equal(isTenantDataPath(path), true, path);
  }
});

test('control-plane routes stay open to the operator', () => {
  for (const path of ['/api/workspaces', '/api/workspaces/2/overview', '/api/users', '/api/audit', '/api/cves', '/api/sync', '/api/auth/me']) {
    assert.equal(isTenantDataPath(path), false, path);
  }
});

test('a prefix match never swallows a different route', () => {
  assert.equal(isTenantDataPath('/api/assets-inventory'), false);
  assert.equal(isTenantDataPath('/api/workspaces/assets'), false);
});

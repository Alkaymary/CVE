import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  effectivePermissions,
  hasPermission,
  isPermissionKey,
  ROLE_PRESETS,
} from './permissions';

test('admin always receives the wildcard permission', () => {
  assert.deepEqual(effectivePermissions({ role: 'admin', permissions: [] }), ['*']);
  assert.equal(hasPermission({ role: 'admin', permissions: [] }, 'users:manage'), true);
});

test('an account without explicit grants falls back to its role preset', () => {
  const viewer = effectivePermissions({ role: 'viewer', permissions: [] });
  assert.ok(viewer.includes('assets:view'));
  assert.equal(viewer.includes('assets:create'), false);
  assert.equal(hasPermission({ role: 'viewer', permissions: [] }, 'assets:create'), false);
});

test('explicit permissions replace the role preset', () => {
  const granted = effectivePermissions({ role: 'viewer', permissions: ['assets:create'] });
  assert.deepEqual(granted, ['assets:create']);
  assert.equal(hasPermission({ role: 'viewer', permissions: ['assets:create'] }, 'assets:create'), true);
});

test('the catalog rejects unknown permission keys', () => {
  assert.equal(isPermissionKey('assets:view'), true);
  assert.equal(isPermissionKey('assets:own-everything'), false);
});

test('role presets contain only catalog keys', () => {
  for (const preset of Object.values(ROLE_PRESETS)) {
    for (const permission of preset) assert.equal(isPermissionKey(permission), true, permission);
  }
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathTouchesAsset, targetOf } from './audit.target';

test('targetOf reads the resource type and numeric id from an API path', () => {
  assert.deepEqual(targetOf('/api/assets/42/suspend'), ['asset', '42']);
  assert.deepEqual(targetOf('/api/users/9'), ['user', '9']);
});

test('pathTouchesAsset does not treat a longer id as a match', () => {
  assert.equal(pathTouchesAsset('/api/assets/42', 42), true);
  assert.equal(pathTouchesAsset('/api/assets/42/history', 42), true);
  assert.equal(pathTouchesAsset('/api/assets/420', 42), false);
  assert.equal(pathTouchesAsset('/api/assets/4', 42), false);
});

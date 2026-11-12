import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashEventV4 } from './audit-event.service';

test('hash version 4 changes when the payload digest or path changes', () => {
  const base = {
    workspaceId: 1,
    eventName: 'assets.update',
    actorUserId: 7,
    actorUsername: 'analyst',
    outcome: 'success',
    httpMethod: 'PATCH',
    endpoint: '/api/assets/:id',
    requestPath: '/api/assets/42',
    ipAddress: '10.0.0.4',
    httpStatus: 200,
    payloadSha256: 'abc',
    targetType: 'asset',
    targetId: '42',
    prevHash: '',
    occurredAt: new Date('2026-11-08T00:00:00.000Z'),
  };
  const a = hashEventV4(base);
  const b = hashEventV4({ ...base, payloadSha256: 'def' });
  const c = hashEventV4({ ...base, requestPath: '/api/assets/43' });
  assert.equal(a.length, 64);
  assert.notEqual(a, b);
  assert.notEqual(a, c);
});

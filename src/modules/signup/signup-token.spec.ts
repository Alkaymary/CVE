import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateSignupToken, hashSignupToken, isExpired, SIGNUP_TOKEN_TTL_MS } from './signup-token';

test('generated tokens are 64 hex characters and unique', () => {
  const a = generateSignupToken();
  const b = generateSignupToken();
  assert.match(a, /^[0-9a-f]{64}$/);
  assert.notEqual(a, b);
});

test('hashing is deterministic and never returns the raw token', () => {
  const token = generateSignupToken();
  const hash = hashSignupToken(token);
  assert.equal(hashSignupToken(token), hash);
  assert.match(hash, /^[0-9a-f]{64}$/);
  assert.notEqual(hash, token);
});

test('expiry is a strict past check', () => {
  const now = new Date('2026-01-01T00:00:00Z');
  assert.equal(isExpired(new Date(now.getTime() - 1), now), true);
  assert.equal(isExpired(new Date(now.getTime() + 1), now), false);
  assert.equal(SIGNUP_TOKEN_TTL_MS, 86_400_000);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { merkleRoot } from './audit-anchor.service';

test('an empty anchor root is stable', () => {
  assert.equal(merkleRoot([]), merkleRoot([]));
  assert.equal(merkleRoot([]).length, 64);
});

test('the root is deterministic and changes with order or content', () => {
  const a = 'a'.repeat(64);
  const b = 'b'.repeat(64);
  assert.equal(merkleRoot([a, b]), merkleRoot([a, b]));
  assert.notEqual(merkleRoot([a, b]), merkleRoot([b, a]));
  assert.notEqual(merkleRoot([a, b]), merkleRoot([a, b, b]));
  assert.notEqual(merkleRoot([a]), merkleRoot([b]));
});

test('an odd level is shaped deterministically', () => {
  const hashes = ['a'.repeat(64), 'b'.repeat(64), 'c'.repeat(64)];
  assert.equal(merkleRoot(hashes), merkleRoot(hashes));
  assert.equal(merkleRoot(hashes).length, 64);
});

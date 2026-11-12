import test from 'node:test';
import assert from 'node:assert/strict';
import { compareVersions, versionMatches, type VersionedCpe } from './version.util';

const cpe = (overrides: Partial<VersionedCpe> = {}): VersionedCpe => ({
  version: null,
  versionStartIncluding: null,
  versionStartExcluding: null,
  versionEndIncluding: null,
  versionEndExcluding: null,
  ...overrides,
});

test('an unbounded technology is a lead, not a mismatch', () => {
  // No detected version means nothing to compare, so every CPE of the matching
  // product stays a possible finding instead of being pruned.
  assert.equal(versionMatches(cpe({ version: '5.2.1' }), null), true);
  assert.equal(versionMatches(cpe({ version: '5.2.1' }), undefined), true);
});

test('an exact CPE version matches only that version', () => {
  assert.equal(versionMatches(cpe({ version: '4.3.1' }), '4.3.1'), true);
  assert.equal(versionMatches(cpe({ version: '4.3.1' }), '4.3.2'), false);
});

test('CPE ANY covers every version of the product', () => {
  assert.equal(versionMatches(cpe({ version: '*' }), '8.3.36'), true);
});

test('CPE NA never confirms a version', () => {
  // `-` is the CPE 2.3 NA logical value. NVD uses it on entries that name no
  // version, and those entries proved nothing about 8.3.36 (ADR-0021).
  assert.equal(versionMatches(cpe({ version: '-' }), '8.3.36'), false);
  assert.equal(versionMatches(cpe({ version: '-' }), '6.8.12'), false);
});

test('version ranges decide instead of the CPE version field', () => {
  const range = cpe({ version: '-', versionStartIncluding: '1.0.0', versionEndExcluding: '4.1.2' });
  assert.equal(versionMatches(range, '3.6.4'), true);
  assert.equal(versionMatches(range, '4.1.2'), false);
  assert.equal(versionMatches(range, '0.9'), false);
});

test('compareVersions pads missing segments with zero', () => {
  assert.equal(compareVersions('1.2', '1.2.0'), 0);
  assert.equal(compareVersions('1.10', '1.9'), 1);
  assert.equal(compareVersions('2.0.0', '10.0.0'), -1);
});

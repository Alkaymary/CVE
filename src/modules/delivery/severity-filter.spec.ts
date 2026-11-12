import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeSeverities, severityMatches } from './severity-filter';

describe('severity filter', () => {
  it('keeps only the four known levels, lowercased and without duplicates', () => {
    assert.deepEqual(
      normalizeSeverities(['Critical', 'critical', ' moderate ', 'low', 'urgent', 42]),
      ['critical', 'medium', 'low'],
    );
    assert.deepEqual(normalizeSeverities('critical'), []);
    assert.deepEqual(normalizeSeverities(undefined), []);
  });

  it('matches advisory severities case-insensitively', () => {
    assert.equal(severityMatches(['critical'], { severity: 'Critical' }), true);
    assert.equal(severityMatches(['critical'], { severity: 'high' }), false);
    assert.equal(severityMatches(['critical', 'high'], { severity: 'high' }), true);
    assert.equal(severityMatches(['medium'], { severity: 'moderate' }), true);
  });

  it('never hides events that carry no severity', () => {
    assert.equal(severityMatches(['critical'], { assetId: 4 }), true);
    assert.equal(severityMatches(['critical'], { severity: null }), true);
  });

  it('passes everything when no levels are selected', () => {
    assert.equal(severityMatches([], { severity: 'low' }), true);
    assert.equal(severityMatches(undefined, { severity: 'low' }), true);
  });
});

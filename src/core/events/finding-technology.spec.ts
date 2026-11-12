import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  certaintyForVersion,
  resolveFindingTechnology,
} from './finding-technology';

describe('finding technology enrichment', () => {
  it('treats a present version as confirmed and a missing one as possible', () => {
    assert.equal(certaintyForVersion('1.26.2'), 'confirmed');
    assert.equal(certaintyForVersion('  '), 'possible');
    assert.equal(certaintyForVersion(null), 'possible');
  });

  it('prefers a versioned technology when several claim the same CVE', () => {
    const result = resolveFindingTechnology(42, [
      {
        name: 'Nginx',
        vendor: 'f5',
        product: 'nginx',
        version: null,
        confidence: 'tentative',
        matchedCveIds: new Set([42]),
      },
      {
        name: 'Nginx',
        vendor: 'f5',
        product: 'nginx',
        version: '1.26.2',
        confidence: 'certain',
        matchedCveIds: new Set([42]),
      },
    ]);
    assert.deepEqual(result, {
      technology: 'Nginx',
      technologyVendor: 'f5',
      technologyProduct: 'nginx',
      technologyVersion: '1.26.2',
      confidence: 'certain',
      certainty: 'confirmed',
    });
  });

  it('returns empty context when nothing claims the CVE', () => {
    const result = resolveFindingTechnology(99, [
      {
        name: 'Nginx',
        vendor: 'f5',
        product: 'nginx',
        version: '1.26.2',
        confidence: 'certain',
        matchedCveIds: new Set([42]),
      },
    ]);
    assert.equal(result.technology, null);
    assert.equal(result.certainty, null);
  });
});

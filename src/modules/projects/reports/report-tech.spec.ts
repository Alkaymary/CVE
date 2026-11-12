import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AssetTechnology,
  gapProductNames,
  groupTechnologiesByAsset,
  hasVersion,
  versionGaps,
} from './report-tech';

const rows: AssetTechnology[] = [
  { assetId: 1, vendor: 'Apache', product: 'HTTP Server', version: '2.4.58' },
  { assetId: 1, vendor: 'PHP', product: 'PHP', version: null },
  { assetId: 2, vendor: 'jQuery', product: 'jQuery', version: '  ' },
  { assetId: 1, vendor: 'Bootstrap', product: 'Bootstrap', version: '' },
  { assetId: 3, vendor: '', product: '   ', version: null },
];

describe('report technology grouping', () => {
  it('keeps every asset separate and preserves the detected order', () => {
    const grouped = groupTechnologiesByAsset(rows);
    assert.deepEqual([...grouped.keys()], [1, 2, 3]);
    assert.deepEqual(
      grouped.get(1)?.map((row) => row.product),
      ['HTTP Server', 'PHP', 'Bootstrap'],
    );
    assert.equal(grouped.has(4), false, 'an asset with no rows must not invent a group');
  });

  it('treats a missing, empty or blank version as a gap and never as a wildcard', () => {
    assert.equal(hasVersion('2.4.58'), true);
    assert.equal(hasVersion(null), false);
    assert.equal(hasVersion(''), false);
    assert.equal(hasVersion('   '), false);
    assert.deepEqual(
      versionGaps(rows).map((row) => row.product),
      ['PHP', 'jQuery', 'Bootstrap', '   '],
    );
  });

  it('names each gap product once, case-insensitively, and skips an unnamed one', () => {
    const duplicated: AssetTechnology[] = [
      { assetId: 1, vendor: 'PHP', product: 'PHP', version: null },
      { assetId: 2, vendor: 'php', product: 'php', version: null },
      { assetId: 3, vendor: 'Fallback Vendor', product: '', version: null },
      { assetId: 4, vendor: '', product: '  ', version: null },
    ];
    assert.deepEqual(gapProductNames(duplicated), ['PHP', 'Fallback Vendor']);
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { telegramAssetScopeMatches } from './outbox.service';

describe('telegram asset scope', () => {
  it('allows every event for general subscriptions', () => {
    assert.equal(telegramAssetScopeMatches({ assetIds: [] }, { event: 'sync.failed' }), true);
  });

  it('allows resource events only for selected assets', () => {
    assert.equal(telegramAssetScopeMatches({ assetIds: [3, 8] }, { assetId: 8 }), true);
    assert.equal(telegramAssetScopeMatches({ assetIds: [3, 8] }, { assetId: 9 }), false);
    assert.equal(telegramAssetScopeMatches({ assetIds: [3, 8] }, { event: 'sync.failed' }), false);
  });
});

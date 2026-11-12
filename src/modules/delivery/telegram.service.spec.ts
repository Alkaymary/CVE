import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeTelegramAssetIds, normalizeTelegramAssetScope, normalizeTelegramChatIds } from './telegram.service';

describe('telegram subscription chat IDs', () => {
  it('trims and de-duplicates chat IDs', () => {
    assert.deepEqual(
      normalizeTelegramChatIds([' 12345678 ', '12345678', '-100987654321']),
      ['12345678', '-100987654321'],
    );
  });

  it('requires at least one chat ID', () => {
    assert.throws(() => normalizeTelegramChatIds([]), /at least one chat ID/);
    assert.throws(() => normalizeTelegramChatIds(undefined), /at least one chat ID/);
  });

  it('rejects malformed chat IDs', () => {
    assert.throws(() => normalizeTelegramChatIds(['@mychannel']), /invalid telegram chat ID/);
    assert.throws(() => normalizeTelegramChatIds(['123 456']), /invalid telegram chat ID/);
    assert.throws(() => normalizeTelegramChatIds(['123-456']), /invalid telegram chat ID/);
    assert.throws(() => normalizeTelegramChatIds(['abc']), /invalid telegram chat ID/);
  });

  it('bounds the chat ID list', () => {
    const chatIds = Array.from({ length: 21 }, (_, index) => String(index + 1));
    assert.throws(() => normalizeTelegramChatIds(chatIds), /more than 20/);
  });
});

describe('telegram subscription asset scope', () => {
  it('deduplicates a selected asset list and treats empty as general', () => {
    assert.deepEqual(normalizeTelegramAssetIds([4, 4, '7']), [4, 7]);
    assert.deepEqual(normalizeTelegramAssetIds([]), []);
    assert.deepEqual(normalizeTelegramAssetIds(undefined), []);
  });

  it('rejects invalid IDs and oversized selections', () => {
    assert.throws(() => normalizeTelegramAssetIds([0]), /invalid asset selection/);
    assert.throws(() => normalizeTelegramAssetIds(['abc']), /invalid asset selection/);
    assert.throws(() => normalizeTelegramAssetIds(Array.from({ length: 201 }, (_, index) => index + 1)), /up to 200/);
  });

  it('keeps topology node types and IDs as a deduplicated scope', () => {
    assert.deepEqual(normalizeTelegramAssetScope([
      { kind: 'container', id: 2 },
      { kind: 'service', id: 3 },
      { kind: 'service', id: 3 },
      { kind: 'task', id: 4 },
      { kind: 'asset', id: 5 },
    ]), [
      { kind: 'container', id: 2 },
      { kind: 'service', id: 3 },
      { kind: 'task', id: 4 },
      { kind: 'asset', id: 5 },
    ]);
    assert.throws(() => normalizeTelegramAssetScope([{ kind: 'unknown', id: 1 }]), /invalid resource selection/);
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizeEmailRecipients } from './email.service';

describe('email subscription recipients', () => {
  it('trims and de-duplicates addresses case-insensitively', () => {
    assert.deepEqual(
      normalizeEmailRecipients([' Security@Example.test ', 'security@example.test', 'ops@example.test']),
      ['Security@Example.test', 'ops@example.test'],
    );
  });

  it('requires at least one recipient', () => {
    assert.throws(() => normalizeEmailRecipients([]), /at least one recipient/);
    assert.throws(() => normalizeEmailRecipients(undefined), /at least one recipient/);
  });

  it('rejects malformed addresses', () => {
    assert.throws(() => normalizeEmailRecipients(['not-an-email']), /invalid email recipient/);
    assert.throws(() => normalizeEmailRecipients(['a@example.test', 'b@']), /invalid email recipient/);
  });

  it('bounds the recipient list', () => {
    const recipients = Array.from({ length: 21 }, (_, index) => `user${index}@example.test`);
    assert.throws(() => normalizeEmailRecipients(recipients), /more than 20/);
  });
});

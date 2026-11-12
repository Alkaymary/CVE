import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  deriveTotpKey,
  openTotpSecret,
  rotateTotpEnvelope,
  sealTotpSecret,
} from './totp-envelope';

describe('totp envelope', () => {
  it('derives a stable key from the same material', () => {
    assert.deepEqual(deriveTotpKey('key-a'), deriveTotpKey('key-a'));
    assert.notDeepEqual(deriveTotpKey('key-a'), deriveTotpKey('key-b'));
  });

  it('round-trips a secret through seal and open', () => {
    const key = deriveTotpKey('historical');
    const sealed = sealTotpSecret(key, 'JBSWY3DPEHPK3PXP');
    assert.equal(openTotpSecret(key, sealed), 'JBSWY3DPEHPK3PXP');
  });

  it('returns null for a different key and for malformed input', () => {
    const key = deriveTotpKey('a');
    const sealed = sealTotpSecret(key, 'JBSWY3DPEHPK3PXP');
    assert.equal(openTotpSecret(deriveTotpKey('b'), sealed), null);
    assert.equal(openTotpSecret(key, 'not-an-envelope'), null);
    assert.equal(openTotpSecret(key, 'v2:x:y:z'), null);
  });

  it('rotates an envelope to the new key and never returns the plaintext', () => {
    const oldKey = deriveTotpKey('old');
    const newKey = deriveTotpKey('new');
    const sealed = sealTotpSecret(oldKey, 'JBSWY3DPEHPK3PXP');
    const rotated = rotateTotpEnvelope(oldKey, newKey, sealed);
    assert.notEqual(rotated, sealed, 'the ciphertext changes under the new key');
    assert.equal(openTotpSecret(newKey, rotated), 'JBSWY3DPEHPK3PXP');
    assert.equal(openTotpSecret(oldKey, rotated), null, 'the old key no longer opens it');
  });

  it('refuses to rotate an envelope the old key cannot open', () => {
    const sealed = sealTotpSecret(deriveTotpKey('other'), 'JBSWY3DPEHPK3PXP');
    assert.equal(rotateTotpEnvelope(deriveTotpKey('old'), deriveTotpKey('new'), sealed), null);
  });
});

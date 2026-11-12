import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TwoFactorService } from './two-factor.service';

function service(): TwoFactorService {
  const config = {
    get: () => ({
      jwtSecret: 'test-jwt-secret',
      twoFactorEncryptionKey: 'test-encryption-key',
      twoFactorIssuer: 'CVEM Test',
    }),
  };
  return new TwoFactorService(config as never);
}

describe('two-factor service', () => {
  it('validates an RFC 6238 SHA-1 code within the accepted time window', () => {
    const twoFactor = service();
    const verification = twoFactor.verifyTotp(
      'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
      '287082',
      59_000,
    );
    assert.equal(verification?.step, 1);
    assert.equal(twoFactor.verifyTotp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', '000000', 59_000), null);
  });

  it('encrypts authenticator secrets with an authenticated envelope', () => {
    const twoFactor = service();
    const encrypted = twoFactor.encryptSecret('JBSWY3DPEHPK3PXP');
    assert.notEqual(encrypted, 'JBSWY3DPEHPK3PXP');
    assert.equal(twoFactor.decryptSecret(encrypted), 'JBSWY3DPEHPK3PXP');
    assert.throws(
      () => twoFactor.decryptSecret(`${encrypted.slice(0, -2)}AA`),
      /cannot be decrypted/,
    );
  });

  it('renders a scannable PNG enrollment QR code', async () => {
    const twoFactor = service();
    const uri = twoFactor.otpauthUri('analyst', 'JBSWY3DPEHPK3PXP');
    const image = await twoFactor.qrCodeDataUrl(uri);
    assert.match(image, /^data:image\/png;base64,/);
    assert.ok(image.length > 1000);
  });

  it('creates ten single-use recovery codes and removes a consumed hash', async () => {
    const twoFactor = service();
    const generated = await twoFactor.generateRecoveryCodes();
    assert.equal(generated.codes.length, 10);
    assert.equal(new Set(generated.codes).size, 10);
    const consumed = await twoFactor.consumeRecoveryCode(generated.hashes, generated.codes[3]);
    assert.equal(consumed?.remaining.length, 9);
    assert.equal(
      await twoFactor.consumeRecoveryCode(consumed?.remaining || [], generated.codes[3]),
      null,
    );
  });
});

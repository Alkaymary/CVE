import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

/**
 * The TOTP-secret envelope shared by the application (`TwoFactorService`) and the
 * key-rotation tool. Extracting it here means the two can never drift apart: a
 * secret written by one is read by the other with exactly the same key material
 * and the same `v1:iv:tag:ciphertext` layout.
 *
 * The derivation prefix is versioned so a future key-format change cannot be read
 * as a silent compatibility bug.
 */

export function deriveTotpKey(material: string): Buffer {
  return createHash('sha256').update(`cvem:totp:v1:${material}`).digest();
}

export function sealTotpSecret(key: Buffer, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${ciphertext.toString('base64')}`;
}

/**
 * Returns the plaintext, or null when the envelope is malformed or was written by
 * a different key. Returning null rather than throwing keeps the caller in control
 * of how a decrypt failure is reported (a 500 for the application, a clear count
 * for the rotation tool).
 */
export function openTotpSecret(key: Buffer, envelope: string): string | null {
  const [version, ivText, tagText, ciphertextText] = String(envelope || '').split(':');
  if (version !== 'v1' || !ivText || !tagText || !ciphertextText) return null;
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivText, 'base64'));
    decipher.setAuthTag(Buffer.from(tagText, 'base64'));
    return Buffer.concat([
      decipher.update(Buffer.from(ciphertextText, 'base64')),
      decipher.final(),
    ]).toString('utf8');
  } catch {
    return null;
  }
}

/**
 * Re-encrypt one envelope from `oldKey` to `newKey`. Returns null when the old key
 * cannot open the envelope, so a rotation run can report exactly which rows would
 * fail without touching them.
 */
export function rotateTotpEnvelope(oldKey: Buffer, newKey: Buffer, envelope: string): string | null {
  const secret = openTotpSecret(oldKey, envelope);
  if (secret === null) return null;
  return sealTotpSecret(newKey, secret);
}

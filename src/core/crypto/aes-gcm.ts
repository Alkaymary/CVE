import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/**
 * Envelope for one application secret: AES-256-GCM with a per-value IV, stored as
 * `iv.tag.ciphertext` in base64url.
 *
 * The key is the 64-hex-character `ENCRYPTION_SECRET_KEY`. Parsing is separate from
 * sealing so a caller can fail with a message that names the variable instead of
 * throwing a raw crypto error.
 */
export function parseEncryptionKey(raw: string): Buffer | null {
  return /^[0-9a-f]{64}$/i.test(raw) ? Buffer.from(raw, 'hex') : null;
}

export function sealSecret(key: Buffer, value: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString('base64url')).join('.');
}

export function openSecret(key: Buffer, value: string): string {
  const [ivText, tagText, ciphertextText] = value.split('.');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivText, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertextText, 'base64url')),
    decipher.final(),
  ]).toString('utf8');
}

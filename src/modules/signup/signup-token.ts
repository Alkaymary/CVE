import { createHash, randomBytes } from 'node:crypto';

/** A verification link lives for one day. */
export const SIGNUP_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export function generateSignupToken(): string {
  return randomBytes(32).toString('hex');
}

/** Only the hash is stored; the plaintext token exists only in the email. */
export function hashSignupToken(raw: string): string {
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

export function isExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt.getTime() <= now.getTime();
}

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * One credential format for both realms. `scrypt$<salt>$<hash>` keeps the salt
 * with the digest, so a console account and an application account are verified
 * by exactly the same code path.
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;
}

export function checkPassword(password: string, stored: string): boolean {
  const [algo, salt, hash] = String(stored || '').split('$');
  if (algo !== 'scrypt' || !salt || !hash) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, 'hex');
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

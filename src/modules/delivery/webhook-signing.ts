import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Request signing for outbound webhooks.
 *
 * A receiver cannot authenticate an HTTP POST that carries no proof of origin — anyone
 * who learns the URL can forge one. Signing binds the body to a shared secret the
 * receiver already trusts, so it can reject a forged request and detect a payload
 * altered in transit.
 *
 * The signature covers a timestamp as well as the body, following the convention Stripe
 * and GitHub use. Signing the body alone leaves a replay window: an attacker who captures
 * one valid request can resend it forever and the receiver has no way to tell it apart
 * from a genuine repeat. Including a timestamp, and rejecting anything outside a
 * tolerance window, closes that.
 *
 * Format: `t=<unix seconds>,v1=<lowercase hex HMAC-SHA256>`
 * Signed string: `<timestamp>.<raw body>`
 */
export const SIGNATURE_HEADER = 'x-cvem-signature';
export const EVENT_ID_HEADER = 'x-cvem-delivery-id';
export const EVENT_TYPE_HEADER = 'x-cvem-event';
/** Attempts start at 1; receivers use this to spot a retry. */
export const ATTEMPT_HEADER = 'x-cvem-attempt';

export interface SignedRequest {
  /** Header value for `SIGNATURE_HEADER`. */
  signature: string;
  /** Unix seconds the signature was produced over. */
  timestamp: number;
}

/** HMAC-SHA256 over `<timestamp>.<body>`, lowercase hex. */
export function computeSignature(
  secret: string,
  body: string,
  timestamp: number,
): string {
  return createHmac('sha256', secret)
    .update(`${timestamp}.${body}`, 'utf8')
    .digest('hex');
}

/** Build the full `t=...,v1=...` header value. */
export function signRequest(secret: string, body: string, now = Date.now()): SignedRequest {
  const timestamp = Math.floor(now / 1000);
  return { signature: `t=${timestamp},v1=${computeSignature(secret, body, timestamp)}`, timestamp };
}

/**
 * Constant-time comparison of two hex signatures.
 *
 * `timingSafeEqual` throws on a length mismatch, so lengths are compared first and any
 * mismatch is a failure rather than an exception. Comparing without this leaks the
 * correct signature's length and prefix through response timing.
 */
export function signaturesMatch(expected: string, received: string): boolean {
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(received, 'utf8');
  if (a.length !== b.length || a.length === 0) {
    return false;
  }
  return timingSafeEqual(a, b);
}

/**
 * Verify a signature header as a receiver would, for tests and for our own use.
 *
 * `toleranceSeconds` bounds replay; 300s (5 minutes) is the usual tolerance and matches
 * the granularity of the timestamp itself.
 */
export function verifySignature(
  secret: string,
  body: string,
  header: string,
  now = Date.now(),
  toleranceSeconds = 300,
): { valid: boolean; reason?: string } {
  const parts = new Map(
    header
      .split(',')
      .map((piece) => piece.trim().split('='))
      .filter((pair) => pair.length === 2) as [string, string][],
  );
  const timestamp = Number(parts.get('t'));
  const provided = parts.get('v1');

  if (!Number.isFinite(timestamp) || !provided) {
    return { valid: false, reason: 'missing or malformed signature header' };
  }
  const ageSeconds = Math.abs(Math.floor(now / 1000) - timestamp);
  if (ageSeconds > toleranceSeconds) {
    return { valid: false, reason: `timestamp outside tolerance (${ageSeconds}s)` };
  }
  if (!signaturesMatch(computeSignature(secret, body, timestamp), provided)) {
    return { valid: false, reason: 'signature does not match' };
  }
  return { valid: true };
}

/**
 * Fresh signing secret for a new subscription: 32 bytes from the CSPRNG, hex-encoded.
 *
 * This secret is the only thing standing between a receiver and a forged payload, so its
 * entropy is a security property rather than a nicety. `Math.random()` is explicitly not a
 * CSPRNG — its output is reproducible from a handful of observed values — and hashing a
 * `Date.now()` + `Math.random()` string does not repair that. `randomBytes` is the only
 * acceptable source here; 256 bits of it, hex-encoded so it survives headers and .env files.
 */
export function generateSecret(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Parse a `Retry-After` header into milliseconds.
 *
 * Only the delay-seconds form is honoured. The HTTP-date form is legal but pointless
 * here: it asks a receiver to tell us when *their* clock says to retry, and clocks
 * disagree. Treating it as "no hint" and falling back to our own backoff is more
 * predictable than trusting a skewed date.
 */
export function parseRetryAfterSeconds(header: string | null | undefined): number | null {
  if (!header) {
    return null;
  }
  const seconds = Number(header.trim());
  return Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : null;
}
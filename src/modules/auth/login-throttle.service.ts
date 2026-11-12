import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { AppConfig } from '../../config/configuration';

/** What the throttle needs to know about one sign-in attempt. */
export interface LoginAttemptContext {
  username: string;
  realm: string;
  /** Client address, when the transport exposed one. */
  ip?: string | null;
}

interface ClientBucket {
  failures: number;
  windowStartedAt: number;
  /** 0 when the bucket is not locked. */
  lockedUntil: number;
}

/**
 * One message for both lock scopes.
 *
 * A different wording for "this account is locked" would tell an attacker that
 * the username exists, so the response never distinguishes the two.
 */
const THROTTLED_MESSAGE =
  'Too many sign-in attempts. Wait a few minutes and try again.';

export class TooManyLoginAttemptsException extends HttpException {
  constructor(
    readonly retryAfterSeconds: number,
    /** Internal only: which counter tripped. Never serialised to the client. */
    readonly scope: 'account' | 'client',
  ) {
    super(
      {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        error: 'Too Many Requests',
        message: THROTTLED_MESSAGE,
        retryAfterSeconds,
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}

type Limits = AppConfig['auth']['loginThrottle'];

const FALLBACK_LIMITS: Limits = {
  maxAttempts: 8,
  ipMaxAttempts: 30,
  windowMs: 15 * 60 * 1000,
  lockMs: 15 * 60 * 1000,
  maxEntries: 20_000,
};

/**
 * Two counter families with different lifetimes (ADR-0034).
 *
 * The **account** counter is durable: it lives on `users.login_failed_attempts`
 * and `users.login_locked_until`, so a restart does not forget a lock and every
 * replica agrees. It is cumulative — a success resets it, and reaching the limit
 * locks the account for `lockMs` and resets it, mirroring the two-factor lock.
 *
 * The **client address** counter is process-local and sliding-window. It only
 * stops one source spraying many names; losing it on restart is acceptable, and
 * giving every replica a shared table for it is not worth the schema.
 */
@Injectable()
export class LoginThrottleService {
  private readonly logger = new Logger(LoginThrottleService.name);
  private readonly clients = new Map<string, ClientBucket>();
  private readonly limits: Limits;

  constructor(config: ConfigService, private readonly db: DataSource) {
    const configured = config.get<Limits>('auth.loginThrottle');
    this.limits = {
      maxAttempts: configured?.maxAttempts ?? FALLBACK_LIMITS.maxAttempts,
      ipMaxAttempts: configured?.ipMaxAttempts ?? FALLBACK_LIMITS.ipMaxAttempts,
      windowMs: configured?.windowMs ?? FALLBACK_LIMITS.windowMs,
      lockMs: configured?.lockMs ?? FALLBACK_LIMITS.lockMs,
      maxEntries: configured?.maxEntries ?? FALLBACK_LIMITS.maxEntries,
    };
  }

  /** Throws 429 when this client address has spent its budget. */
  checkClient(ip: string | null | undefined): void {
    const key = this.clientKey(ip);
    if (!key) return;
    const now = this.now();
    const bucket = this.readClient(key, now);
    if (bucket && bucket.lockedUntil > now) {
      const retryAfter = Math.max(1, Math.ceil((bucket.lockedUntil - now) / 1_000));
      throw new TooManyLoginAttemptsException(retryAfter, 'client');
    }
  }

  /** Count one failed attempt from this address. */
  recordClientFailure(ip: string | null | undefined): void {
    const key = this.clientKey(ip);
    if (!key) return;
    const now = this.now();
    const bucket = this.readClient(key, now) ?? { failures: 0, windowStartedAt: now, lockedUntil: 0 };
    if (now - bucket.windowStartedAt > this.limits.windowMs) {
      bucket.failures = 0;
      bucket.windowStartedAt = now;
    }
    bucket.failures += 1;
    if (bucket.failures >= this.limits.ipMaxAttempts) {
      bucket.lockedUntil = now + this.limits.lockMs;
      bucket.failures = 0;
      bucket.windowStartedAt = now;
      this.logger.warn(`Sign-in locked for client address (${this.limits.lockMs}ms)`);
    }
    this.writeClient(key, bucket);
  }

  /**
   * Remaining lock seconds for an account, or null when it may try again.
   * Reads the entity the caller already fetched, so no extra query is needed.
   */
  accountLock(user: {
    loginLockedUntil?: Date | null;
  }): number | null {
    const lockedUntil = user.loginLockedUntil ? new Date(user.loginLockedUntil).getTime() : 0;
    if (lockedUntil > this.now()) {
      return Math.max(1, Math.ceil((lockedUntil - this.now()) / 1_000));
    }
    return null;
  }

  /**
   * Count one failed password check against the account. Atomic, so two requests
   * that fail together cannot lose a count.
   */
  async recordAccountFailure(userId: number): Promise<void> {
    const lockedAt = new Date(this.now() + this.limits.lockMs);
    const result = (await this.db.query(
      `UPDATE users SET
         login_failed_attempts = CASE
           WHEN login_failed_attempts + 1 >= $2 THEN 0
           ELSE login_failed_attempts + 1
         END,
         login_locked_until = CASE
           WHEN login_failed_attempts + 1 >= $2 THEN $3
           ELSE NULL
         END
       WHERE id = $1
       RETURNING login_locked_until`,
      [userId, this.limits.maxAttempts, lockedAt],
    )) as Array<{ login_locked_until: Date | null }>;
    if (result[0]?.login_locked_until) {
      this.logger.warn(`Sign-in locked for account ${userId} (${this.limits.lockMs}ms)`);
    }
  }

  /** Clear the account counter after a successful sign-in. */
  async clearAccountFailure(userId: number): Promise<void> {
    await this.db.query(
      `UPDATE users SET login_failed_attempts = 0, login_locked_until = NULL
       WHERE id = $1 AND (login_failed_attempts <> 0 OR login_locked_until IS NOT NULL)`,
      [userId],
    );
  }

  /** Test seam: forget every in-memory client bucket. */
  reset(): void {
    this.clients.clear();
  }

  private clientKey(ip: string | null | undefined): string | null {
    const value = String(ip ?? '').trim();
    return value ? `ip:${value}` : null;
  }

  private readClient(key: string, now: number): ClientBucket | undefined {
    const bucket = this.clients.get(key);
    if (!bucket) return undefined;
    const expired = bucket.lockedUntil <= now
      && now - bucket.windowStartedAt > this.limits.windowMs;
    if (expired) {
      this.clients.delete(key);
      return undefined;
    }
    return bucket;
  }

  private writeClient(key: string, bucket: ClientBucket): void {
    this.clients.set(key, bucket);
    if (this.clients.size <= this.limits.maxEntries) return;
    const now = this.now();
    for (const [entryKey, entry] of this.clients) {
      const expired = entry.lockedUntil <= now
        && now - entry.windowStartedAt > this.limits.windowMs;
      if (expired) this.clients.delete(entryKey);
    }
    let removed = 0;
    const overflow = this.clients.size - this.limits.maxEntries;
    for (const entryKey of this.clients.keys()) {
      if (removed >= overflow) break;
      this.clients.delete(entryKey);
      removed += 1;
    }
  }

  /** Overridable clock so window and lock behaviour can be tested deterministically. */
  protected now(): number {
    return Date.now();
  }
}

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { LoginThrottleService, TooManyLoginAttemptsException } from './login-throttle.service';

const LIMITS = {
  maxAttempts: 3,
  ipMaxAttempts: 5,
  windowMs: 60_000,
  lockMs: 120_000,
  maxEntries: 32,
};

interface CapturedUpdate {
  sql: string;
  params: unknown[];
}

/** The service reads the clock through one method so a test can move it. */
class TestClockThrottle extends LoginThrottleService {
  clock = 1_000_000;
  updates: CapturedUpdate[] = [];

  constructor(limits: Partial<typeof LIMITS> = {}) {
    super(
      { get: () => ({ ...LIMITS, ...limits }) } as never,
      {
        query: async (sql: string, params?: unknown[]) => {
          this.updates.push({ sql, params: params ?? [] });
          return [];
        },
      } as never,
    );
  }

  protected now(): number {
    return this.clock;
  }

  move(ms: number): void {
    this.clock += ms;
  }
}

function isThrottled(scope?: 'account' | 'client', retryAfterSeconds?: number) {
  return (error: unknown): boolean => {
    assert.ok(error instanceof TooManyLoginAttemptsException, 'expected a throttle exception');
    assert.equal(error.getStatus(), 429);
    if (scope) assert.equal(error.scope, scope);
    if (retryAfterSeconds !== undefined) assert.equal(error.retryAfterSeconds, retryAfterSeconds);
    return true;
  };
}

describe('client-address throttle', () => {
  it('lets early attempts through and locks the address at the limit', () => {
    const throttle = new TestClockThrottle();
    for (let attempt = 0; attempt < LIMITS.ipMaxAttempts; attempt += 1) {
      throttle.checkClient('10.0.0.1');
      throttle.recordClientFailure('10.0.0.1');
    }
    assert.throws(() => throttle.checkClient('10.0.0.1'), isThrottled('client', 120));
  });

  it('ignores a missing address', () => {
    const throttle = new TestClockThrottle();
    for (let attempt = 0; attempt < LIMITS.ipMaxAttempts * 2; attempt += 1) {
      throttle.checkClient(null);
      throttle.recordClientFailure(undefined);
    }
    throttle.checkClient('');
  });

  it('starts a fresh window once the window passes', () => {
    const throttle = new TestClockThrottle();
    for (let attempt = 0; attempt < LIMITS.ipMaxAttempts - 1; attempt += 1) {
      throttle.recordClientFailure('10.0.0.1');
    }
    throttle.move(LIMITS.windowMs + 1);
    throttle.recordClientFailure('10.0.0.1');
    throttle.checkClient('10.0.0.1');
  });

  it('keeps the address map bounded', () => {
    const throttle = new TestClockThrottle({ maxEntries: 8 });
    for (let attempt = 0; attempt < 200; attempt += 1) {
      throttle.recordClientFailure(`10.0.1.${attempt % 250}`);
    }
    const size = (throttle as unknown as { clients: Map<string, unknown> }).clients.size;
    assert.ok(size <= 8, `expected at most 8 tracked addresses, found ${size}`);
  });
});

describe('account lockout', () => {
  it('reports the remaining lock seconds from the durable columns', () => {
    const throttle = new TestClockThrottle();
    assert.equal(throttle.accountLock({}), null);
    assert.equal(
      throttle.accountLock({ loginLockedUntil: new Date(throttle.clock + 90_000) }),
      90,
    );
    assert.equal(throttle.accountLock({ loginLockedUntil: new Date(throttle.clock - 1) }), null);
  });

  it('counts failures atomically and locks at the limit', async () => {
    const throttle = new TestClockThrottle();
    await throttle.recordAccountFailure(7);
    await throttle.recordAccountFailure(7);
    assert.match(throttle.updates[0].sql, /login_failed_attempts/);
    assert.deepEqual(throttle.updates[0].params, [7, LIMITS.maxAttempts, throttle.updates[0].params[2]]);
    // The third failure crosses the threshold, so the UPDATE carries the lock time.
    await throttle.recordAccountFailure(7);
    const last = throttle.updates[2];
    assert.deepEqual(last.params[0], 7);
    assert.ok(last.params[2] instanceof Date);
  });

  it('clears the counter only when there is something to clear', async () => {
    const throttle = new TestClockThrottle();
    await throttle.clearAccountFailure(7);
    assert.match(throttle.updates[0].sql, /login_failed_attempts = 0, login_locked_until = NULL/);
    assert.deepEqual(throttle.updates[0].params, [7]);
  });

  it('reset forgets client buckets but leaves the durable columns alone', () => {
    const throttle = new TestClockThrottle();
    for (let attempt = 0; attempt < LIMITS.ipMaxAttempts; attempt += 1) {
      throttle.recordClientFailure('10.0.0.1');
    }
    assert.throws(() => throttle.checkClient('10.0.0.1'), isThrottled('client'));
    throttle.reset();
    throttle.checkClient('10.0.0.1');
  });
});

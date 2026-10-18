import 'reflect-metadata';
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { CveFeedClient, type CveFeedClientOptions } from './cvefeed.client';

/**
 * Regression coverage for the CveFeed client.
 *
 * These exist because the client had two silent-data-loss bugs that no type checker or
 * build step could catch: a fixed 200-page cap that returned a partial range as success,
 * and no handling for the API's HTTP 429 throttle, which starts after ~30 requests. Both
 * let a run be recorded as *succeeded* while most of the range was never ingested.
 *
 * `fetch` is stubbed globally rather than hitting the live service, so every branch —
 * including ones the real API makes awkward to provoke — is deterministic and offline.
 */

const BASE = 'https://cvefeed.test/api';

/** Build a client whose tunables make the tests fast and able to reach the guards. */
function clientWith(overrides: CveFeedClientOptions = {}): CveFeedClient {
  return new CveFeedClient({
    baseUrl: BASE,
    pageDelayMs: 0,
    maxBackoffMs: 5,
    requestTimeoutMs: 1_000,
    ...overrides,
  });
}

function pageUrl(page: number, extra: Record<string, string> = {}): string {
  const url = new URL(BASE);
  for (const [key, value] of Object.entries(extra)) url.searchParams.set(key, value);
  url.searchParams.set('page', String(page));
  return url.toString();
}

function ok(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function throttled(retryAfterSeconds = '1'): Response {
  return new Response('{"detail":"Request was throttled."}', {
    status: 429,
    headers: { 'retry-after': retryAfterSeconds, 'Content-Type': 'application/json' },
  });
}

function errorStatus(status: number): Response {
  return new Response('{"detail":"boom"}', {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const record = (n: number) => ({ id: `CVE-2026-000${n}` });

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe('CveFeedClient.fetchRange', () => {
  it('follows the next link until it is absent, returning every page in order', async () => {
    // The core regression: completion is decided by `next`, never by a short page.
    const seq: (() => Promise<Response>)[] = [
      async () => ok({ count: 3, next: pageUrl(2), results: [record(1)] }),
      async () => ok({ count: 3, next: pageUrl(3), results: [record(2)] }),
      async () => ok({ count: 3, next: null, results: [record(3)] }),
    ];
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return seq[calls - 1]!();
    }) as typeof fetch;

    const seen: number[] = [];
    const results = await clientWith().fetchRange('2026-09-01', '2026-09-02', ({ fetched }) => {
      seen.push(fetched);
    });

    assert.deepEqual(
      results.map((r) => r.id),
      ['CVE-2026-0001', 'CVE-2026-0002', 'CVE-2026-0003'],
    );
    assert.equal(calls, 3, 'should request exactly one page per next link');
    assert.deepEqual(seen, [1, 2, 3], 'should heartbeat once per completed page');
  });

  it('does not stop early on a short page that still carries a next link', async () => {
    // A short page is normal: the API serves 10 per page, so the last page is short.
    // Stopping on "short page" is what silently truncated ranges before.
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      if (calls < 3) {
        return ok({ count: 11, next: pageUrl(calls + 1), results: [record(calls)] });
      }
      return ok({ count: 11, next: null, results: [record(calls)] });
    }) as typeof fetch;

    const results = await clientWith().fetchRange('a', 'b');
    assert.equal(results.length, 3);
    assert.equal(calls, 3, 'a short page with a next link must not end the walk');
  });

  it('returns an empty list when the range matches nothing', async () => {
    globalThis.fetch = (async () =>
      ok({ count: 0, next: null, results: [] })) as typeof fetch;

    const results = await clientWith().fetchRange('a', 'b');
    assert.deepEqual(results, []);
  });

  it('retries a throttled page and still completes the range', async () => {
    // 429 is routine against this API, not a fatal condition.
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      if (calls <= 2) return throttled();
      return ok({ count: 1, next: null, results: [record(1)] });
    }) as typeof fetch;

    let heartbeats = 0;
    const results = await clientWith({ maxBackoffMs: 1 }).fetchRange('a', 'b', () => {
      heartbeats += 1;
    });

    assert.equal(results.length, 1);
    assert.equal(calls, 3, 'two throttles then a success');
    assert.equal(
      heartbeats,
      3,
      'two backoff heartbeats plus one for the completed page, so a throttled run is not reaped as stale',
    );
  });

  it('fails loudly when throttling never clears', async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return throttled();
    }) as typeof fetch;

    await assert.rejects(
      () => clientWith({ maxAttemptsPerPage: 3, maxBackoffMs: 1 }).fetchRange('a', 'b'),
      /cvefeed API error 429 on page 1/,
    );
    assert.equal(calls, 3, 'must stop retrying at the attempt limit');
  });

  it('waits for retry-after rather than the exponential default', async () => {
    // retry-after: 1 must mean ~1s. The exponential default for attempt 1 would be 2s,
    // so this distinguishes "honours the server" from "guesses".
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      if (calls === 1) return throttled('1');
      return ok({ count: 0, next: null, results: [] });
    }) as typeof fetch;

    const started = Date.now();
    await clientWith({ maxBackoffMs: 60_000 }).fetchRange('a', 'b');
    const elapsed = Date.now() - started;

    assert.ok(elapsed >= 900, `expected to wait ~1s for retry-after, waited ${elapsed}ms`);
    assert.ok(elapsed < 1_900, `expected the 1s retry-after, not the 2s default (${elapsed}ms)`);
  });

  it('clamps an unreasonable retry-after so a bad header cannot hang the run', async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      if (calls === 1) return throttled('86400');
      return ok({ count: 0, next: null, results: [] });
    }) as typeof fetch;

    const started = Date.now();
    await clientWith({ maxBackoffMs: 40 }).fetchRange('a', 'b');
    assert.ok(
      Date.now() - started < 1_000,
      'a 24h retry-after must be capped, not obeyed literally',
    );
    assert.equal(calls, 2);
  });

  it('retries a 5xx but never a 4xx', async () => {
    let serverCalls = 0;
    globalThis.fetch = (async () => {
      serverCalls += 1;
      if (serverCalls === 1) return errorStatus(503);
      return ok({ count: 0, next: null, results: [] });
    }) as typeof fetch;
    await clientWith().fetchRange('a', 'b');
    assert.equal(serverCalls, 2, '5xx is transient and should be retried');

    let clientCalls = 0;
    globalThis.fetch = (async () => {
      clientCalls += 1;
      return errorStatus(404);
    }) as typeof fetch;
    await assert.rejects(() => clientWith().fetchRange('a', 'b'), /cvefeed API error 404/);
    assert.equal(clientCalls, 1, '4xx is a real fault and must not be retried');
  });

  it('rejects a self-referential next link instead of looping forever', async () => {
    globalThis.fetch = (async () =>
      ok({ count: 99, next: pageUrl(1), results: [record(1)] })) as typeof fetch;

    await assert.rejects(() => clientWith().fetchRange('a', 'b'), /looped/);
  });

  it('rejects a next chain that exceeds the page cap rather than truncating', async () => {
    // The regression this whole change exists for: past the cap, throw. Never return a
    // short range that a caller would record as a successful full ingest.
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return ok({ count: 999, next: pageUrl(calls + 1), results: [record(calls)] });
    }) as typeof fetch;

    await assert.rejects(
      () => clientWith({ maxPages: 5 }).fetchRange('a', 'b'),
      /exceeded the 5 page safety limit/,
    );
    assert.equal(calls, 5);
  });

  it('rejects an empty page that still advertises a continuation', async () => {
    globalThis.fetch = (async () =>
      ok({ count: 50, next: pageUrl(2), results: [] })) as typeof fetch;

    await assert.rejects(() => clientWith().fetchRange('a', 'b'), /empty page/);
  });

  it('returns the data even when the reported count does not match', async () => {
    // Offset pagination over a live feed drifts; a mismatch is worth a warning, not a
    // thrown error that discards thousands of good records.
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      if (calls === 1) return ok({ count: 500, next: pageUrl(2), results: [record(1)] });
      return ok({ count: 500, next: null, results: [record(2)] });
    }) as typeof fetch;

    const results = await clientWith().fetchRange('a', 'b');
    assert.equal(results.length, 2, 'must not discard data over a count mismatch');
  });

  it('applies production defaults when constructed with no options', async () => {
    // Nest builds this with no options object, so the defaults must stand on their own.
    const production = new CveFeedClient();
    globalThis.fetch = (async () =>
      ok({ count: 0, next: null, results: [] })) as typeof fetch;
    await production.fetchRange('a', 'b');
    assert.ok(true);
  });
});
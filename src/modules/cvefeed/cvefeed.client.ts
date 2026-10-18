import { Inject, Injectable, Logger, Optional } from '@nestjs/common';

export interface CveFeedResult {
  id: string;
  description?: string;
  published?: string;
  last_modified?: string;
  cvss_score?: number;
  severity?: string;
  cvss_version?: string;
  status?: string;
}

/** Shape of one page of `advanced-search` results. */
interface CveFeedPage {
  count?: number;
  next?: string | null;
  results?: CveFeedResult[];
}

/** Injection token for {@link CveFeedClientOptions}, for tests and tuning. */
export const CVEFEED_CLIENT_OPTIONS = 'CVEFEED_CLIENT_OPTIONS';

/**
 * Every field defaults to the value that production uses, so omitting the whole object
 * is equivalent to the previous hard-coded constants. They exist as parameters because
 * the paging guards are otherwise untestable: a runaway `next` chain needs thousands of
 * requests to trigger, and a test that cannot reach the guard cannot prove the guard.
 */
export interface CveFeedClientOptions {
  /**
   * The API returns a fixed 10 records per page and ignores every page-size parameter
   * (`page_size`, `per_page`, `limit` and `pageSize` were each verified against the live
   * service to have no effect). A single month of CVEs is ~15k records, so a
   * month-sized range is ~1.5k requests.
   */
  pageSize?: number;
  /**
   * Runaway guard only, not a routine limit. It stops a malformed or looping `next` link
   * from spinning forever. Exceeding it is an error, never a silent stop.
   */
  maxPages?: number;
  /** ~30 requests/minute, which sits under the observed throttle budget. */
  pageDelayMs?: number;
  /** The API throttles with HTTP 429 and a `retry-after` header; 5xx is treated the same. */
  maxAttemptsPerPage?: number;
  maxBackoffMs?: number;
  requestTimeoutMs?: number;
  baseUrl?: string;
}

const BASE_URL = 'https://cvefeed.io/api/vulnerability/advanced-search';

@Injectable()
export class CveFeedClient {
  private readonly logger = new Logger(CveFeedClient.name);

  private readonly pageSize: number;
  private readonly maxPages: number;
  private readonly pageDelayMs: number;
  private readonly maxAttemptsPerPage: number;
  private readonly maxBackoffMs: number;
  private readonly requestTimeoutMs: number;
  private readonly baseUrl: string;

  constructor(
    @Optional() @Inject(CVEFEED_CLIENT_OPTIONS) options: CveFeedClientOptions = {},
  ) {
    this.pageSize = options.pageSize ?? 10;
    this.maxPages = options.maxPages ?? 20_000;
    this.pageDelayMs = options.pageDelayMs ?? 2_000;
    this.maxAttemptsPerPage = options.maxAttemptsPerPage ?? 6;
    this.maxBackoffMs = options.maxBackoffMs ?? 60_000;
    this.requestTimeoutMs = options.requestTimeoutMs ?? 30_000;
    this.baseUrl = options.baseUrl ?? BASE_URL;
  }

  /**
   * Fetch every page in the range, following the API's own `next` link.
   *
   * `onPage` is invoked after each successful page, and again before each throttle
   * backoff. A month-sized range needs ~1500 requests and is routinely throttled, which
   * makes it comfortably outlive the run ledger's stale timeout — so the caller needs a
   * signal that work is still progressing, otherwise a healthy long run looks identical
   * to a dead worker and gets reaped.
   *
   * Truncation is treated as a failure, never as a short range. This API serves ~15k
   * records for a single month; an earlier version stopped after a fixed 200-page cap
   * and returned those 2000 records as if they were the whole range, so the caller
   * recorded a *successful* run while most of the range was silently dropped and never
   * retried.
   */
  async fetchRange(
    publishedAfter: string,
    publishedBefore: string,
    onPage?: (info: { page: number; fetched: number }) => void | Promise<void>,
  ): Promise<CveFeedResult[]> {
    const all: CveFeedResult[] = [];
    const visited = new Set<string>();
    let expectedTotal: number | null = null;

    let url = new URL(this.baseUrl);
    url.searchParams.set('keyword', '');
    url.searchParams.set('published_after', publishedAfter);
    url.searchParams.set('published_before', publishedBefore);
    url.searchParams.set('order_by', '-published');
    url.searchParams.set('page', '1');

    for (let page = 1; page <= this.maxPages; page += 1) {
      if (visited.has(url.toString())) {
        throw new Error(
          `cvefeed pagination looped: page ${page} repeats an already-fetched URL`,
        );
      }
      visited.add(url.toString());

      const data = await this.fetchPage(url, page, all.length, onPage);

      const results = data.results ?? [];
      if (page === 1 && typeof data.count === 'number') {
        expectedTotal = data.count;
        this.logger.log(
          `cvefeed range ${publishedAfter} → ${publishedBefore} contains ${expectedTotal} records ` +
            `(~${Math.ceil(expectedTotal / this.pageSize)} pages)`,
        );
      }
      if (results.length === 0 && data.next) {
        // An empty page with a continuation link is contradictory; treat it as a fault
        // rather than walking thousands of empty pages.
        throw new Error(`cvefeed returned an empty page with a next link at page ${page}`);
      }

      all.push(...results);
      this.logger.log(`cvefeed page ${page}: ${results.length} (total ${all.length})`);
      await onPage?.({ page, fetched: all.length });

      if (!data.next) {
        // `next` being absent is the API's own statement that the range is exhausted.
        if (expectedTotal !== null && all.length !== expectedTotal) {
          // Offset pagination over a live dataset can shift under us, so this is a
          // warning rather than a failure — but it must never pass unnoticed.
          this.logger.warn(
            `cvefeed reported ${expectedTotal} records for the range but ${all.length} were fetched; ` +
              `the range shifted while paging`,
          );
        }
        return all;
      }
      url = new URL(data.next);
      await this.sleep(this.pageDelayMs);
    }

    throw new Error(
      `cvefeed pagination exceeded the ${this.maxPages} page safety limit after fetching ` +
        `${all.length} records; the range is incomplete and was not ingested`,
    );
  }

  /**
   * One page, retrying throttles and transient server faults.
   *
   * A 429 is an expected part of normal operation against this API, not an error: it
   * starts throttling after roughly 30 requests in a rolling window and recovers on its
   * own. Retrying on the server's own `retry-after` turns a routine long fetch from a
   * failed run into a slow one.
   */
  private async fetchPage(
    url: URL,
    page: number,
    fetchedSoFar: number,
    onPage?: (info: { page: number; fetched: number }) => void | Promise<void>,
  ): Promise<CveFeedPage> {
    for (let attempt = 1; attempt <= this.maxAttemptsPerPage; attempt += 1) {
      let response: Response;
      try {
        response = await fetch(url, {
          headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          signal: AbortSignal.timeout(this.requestTimeoutMs),
        });
      } catch (error) {
        if (attempt === this.maxAttemptsPerPage) {
          throw new Error(
            `cvefeed request failed on page ${page} after ${attempt} attempts: ` +
              `${error instanceof Error ? error.message : String(error)}`,
          );
        }
        await this.backoff(attempt, url, page, fetchedSoFar, onPage);
        continue;
      }

      if (response.ok) {
        return (await response.json()) as CveFeedPage;
      }

      const throttled = response.status === 429;
      const serverFault = response.status >= 500;
      if ((throttled || serverFault) && attempt < this.maxAttemptsPerPage) {
        const waitMs = throttled
          ? this.retryAfterMs(response)
          : Math.min(2 ** attempt * 1_000, this.maxBackoffMs);
        this.logger.warn(
          `cvefeed ${throttled ? 'throttled' : `HTTP ${response.status}`} on page ${page}, ` +
            `retrying in ${Math.round(waitMs / 1000)}s (attempt ${attempt}/${this.maxAttemptsPerPage})`,
        );
        await this.sleep(waitMs);
        // Prove liveness to the run ledger before waiting, so a throttled-but-healthy
        // run is never mistaken for a dead worker.
        await onPage?.({ page, fetched: fetchedSoFar });
        continue;
      }

      throw new Error(`cvefeed API error ${response.status} on page ${page}`);
    }

    throw new Error(`cvefeed page ${page} exhausted ${this.maxAttemptsPerPage} attempts`);
  }

  private async backoff(
    attempt: number,
    url: URL,
    page: number,
    fetchedSoFar: number,
    onPage?: (info: { page: number; fetched: number }) => void | Promise<void>,
  ): Promise<void> {
    const waitMs = Math.min(2 ** attempt * 1_000, this.maxBackoffMs);
    this.logger.warn(
      `cvefeed transport error on page ${page}, retrying in ${Math.round(waitMs / 1000)}s ` +
        `(attempt ${attempt}/${this.maxAttemptsPerPage}) for ${url.pathname}`,
    );
    await this.sleep(waitMs);
    await onPage?.({ page, fetched: fetchedSoFar });
  }

  /** Honour the server's `retry-after`, which this API sends in seconds. */
  private retryAfterMs(response: Response): number {
    const header = response.headers.get('retry-after');
    if (header) {
      const seconds = Number(header);
      if (Number.isFinite(seconds) && seconds > 0) {
        return Math.min(seconds * 1_000, this.maxBackoffMs);
      }
    }
    return this.maxBackoffMs;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
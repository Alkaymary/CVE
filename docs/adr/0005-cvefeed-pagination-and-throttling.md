# ADR-0005: CveFeed ingestion fails loudly on truncation and honours API throttling

- **Status:** Accepted
- **Date:** 2026-10-06
- **Layer:** 1 (ingestion)
- **Related:** [ADR-0004](0004-sync-run-ledger.md)

## Context

ADR-0004 made the run ledger authoritative about whether an ingest may start and how it
ended. That made a pre-existing defect in `CveFeedClient` materially worse rather than
better: the ledger faithfully recorded a **successful** run for work that was silently
incomplete.

Measured against the live API:

- `advanced-search` serves a fixed **10 records per page**. `page_size`, `pageSize`,
  `per_page` and `limit` were each tried and have no effect.
- September 2026 alone contains **15,094 records** — about **1,510 requests**.
- The client stopped after a fixed `MAX_PAGES = 200`, i.e. **2,000 records**, and
  returned them as if the range were exhausted. `CveFeedService` then ran its normal
  upsert path and recorded `succeeded`. Roughly 87% of the range was dropped, and
  because nothing failed there was no signal to retry it.
- Completion was inferred from `results.length < 10` rather than from the API's own
  `next` link, so it depended on an undocumented page size.
- The API throttles with **HTTP 429** and a `retry-after` header, starting after roughly
  **30 requests** in a rolling window (`{"detail":"Request was throttled. Expected
  available in 20 seconds."}`). The client had no retry at all, so any range longer than
  about 30 pages failed outright.

Together these mean the client could not complete a realistic range at all, and its two
ways of failing were "report success while dropping data" and "crash".

## Decision

**Completion is determined solely by the absence of `next`, and every other outcome is
an error.**

- Follow the `next` link the API returns. Stop only when it is absent.
- A page shorter than the page size no longer ends the walk. That inference was the bug.
- `MAX_PAGES` is retained purely as a runaway guard and **throws** when reached. It is
  never a routine limit and never a silent stop.
- Track visited URLs and fail on a repeated one, so a self-referential or malformed
  `next` chain is caught immediately rather than after thousands of requests.
- Reject an empty page that still advertises a continuation: that combination is
  contradictory, and walking it would burn the whole range's requests for no data.

**Throttling is expected, not exceptional.**

- Retry 429 and 5xx up to 6 attempts per page, honouring the server's `retry-after`
  (capped, so a bad header cannot hang the run) and falling back to exponential backoff.
- 4xx is a genuine fault and is raised immediately without retrying.
- Every backoff invokes the caller's `onPage` callback. A throttled run is slow, not
  dead: without a heartbeat during the wait, ADR-0004's stale reaper would kill a healthy
  run after `sync.staleMinutes` and release its claim mid-ingest.

**A count mismatch warns but does not fail.** `advanced-search` uses offset pagination
over a live feed, so records published mid-walk legitimately shift the result set. The
mismatch is logged loudly; the fetched records are still returned, because discarding
thousands of valid records over a drifted total would be a worse outcome than the drift.

The tunables (`pageSize`, `maxPages`, `pageDelayMs`, `maxAttemptsPerPage`,
`maxBackoffMs`, `requestTimeoutMs`, `baseUrl`) moved from module constants to an optional
injected options object, defaulting to the production values. This is not decoration: the
runaway guard needs thousands of requests to trigger and a 20,000-page cap is impossible
to reach in a test, so without injection the most important branch would ship unverified.
Nest constructs the client with no options, so the defaults are the production path.

The inter-page delay is 2s (≈30 requests/minute), which sits under the observed
throttle budget and keeps a normal run from needing retries at all.

## Consequences

**Good**

- A range is either fetched completely or reported as failed. There is no third state
  where a partial ingest looks successful.
- Month-sized ranges are now reachable: ~1,510 requests, roughly 50 minutes at 2s/page,
  with heartbeats throughout so the ledger stays accurate.
- The throttle is absorbed rather than fatal, so routine long fetches are slow instead of
  broken.

**Costs and limits**

- A month-sized backfill takes ~50 minutes. This is bounded by a third-party API that
  serves 10 records per request and offers no page-size control, not by our code.
- Retries mean a genuinely unavailable API takes longer to surface as a failure.
- The options object is injectable, so a caller could configure a `maxPages` low enough
  to truncate. The shipped default is 20,000 and truncation still throws.

## Verification

Live, against the real API (read-only):

- A narrow multi-page window returned **12 records over 2 pages**, exactly matching the
  API's reported `count`, with no duplicate ids and every record inside the window.
- A 240-page walk over September 2026 completed in 511s, crossing both the page-31
  throttle wall and the old 200-page cap. Heartbeats fired once per page, confirming the
  claim stays alive across a multi-minute run.
- The throttle was characterised directly: `429` with `retry-after: 20` at page 31 under
  the old 1.2s delay.

Durable, offline — `npm test` (`src/modules/cvefeed/cvefeed.client.spec.ts`, 13/13):
`fetch` is stubbed so every branch is deterministic, including the throttle path the live
API will not provoke on demand. Covers `next`-following and ordering, short-page
continuation, empty ranges, 429 retry-then-succeed with a heartbeat per backoff,
429 exhaustion, `retry-after` honoured *and* clamped, 5xx retried vs 4xx not, loop
detection, the runaway page cap, empty-page-with-`next`, count-drift tolerance, and
production defaults with no options supplied.
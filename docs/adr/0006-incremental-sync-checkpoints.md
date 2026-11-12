# ADR-0006: Resume feed syncs from the last successful range

- **Status:** Accepted
- **Date:** 2026-10-26
- **Layer:** 1 (ingestion)
- **Related:** [ADR-0004](0004-sync-run-ledger.md), [ADR-0005](0005-cvefeed-pagination-and-throttling.md)

## Context

Incremental synchronization must resume after the upper bound that was actually
queried, not after the worker happens to finish. NVD previously advanced
`lastSyncEnd` to completion time even though `runIncremental()` had captured an
earlier query end. A long sync could therefore skip CVEs modified while it was
running. Its timezone-less state strings could also be interpreted in the server's
local timezone when resumed.

CveFeed's scheduled job ran every 30 minutes but repeatedly fetched from the start
of the current day through the end of that day. It did not use the previous
successful range, and its future end-of-day bound was not a usable checkpoint for
catch-up during the day.

## Decision

- NVD captures one `to` bound per run and advances `lastSyncEnd` only to that bound,
  in the same transaction as the durable corpus-change event. Backfills advance it
  to their requested end. New state and backfill cursor values are ISO UTC; legacy
  timezone-less NVD values are interpreted as UTC.
- If NVD's state key is absent, it resumes from the latest successful ledger range
  when available, then falls back to its existing seven-day first-run lookback.
- A CveFeed run without explicit bounds resumes from the `before` bound of the most
  recent successful CveFeed run and ends at the current time. With no successful
  history, it starts at local midnight. Legacy future end-of-day bounds are clamped
  to now. Failed runs do not become checkpoints.
- Explicit CveFeed ranges remain explicit. The feed's existing provider query still
  filters by publication date; this change does not add a modified-date query.
- No schema migration is required. The existing `sync_runs` ledger is the durable
  fallback for NVD and the checkpoint source for CveFeed.

## Consequences

- Scheduled NVD and CveFeed runs catch up from successful work without moving their
  checkpoint past the fetched range.
- CveFeed may re-fetch a boundary record; existing upsert behavior is idempotent.
- CveFeed continues to discover by publication date. Updates to old advisories are
  still governed by the provider's supported query fields.

## Verification

- Focused sync tests passed: 25/25; `npm run typecheck` passed.
- Docker app rebuilt and restarted; the app container reported healthy and
  `http://127.0.0.1:3100` returned HTTP 200. The PostgreSQL container and volume were
  not restarted in the final deployment.
- Full `npm test`: 158 passed, 1 failed, 1 skipped. The unrelated failure is the
  existing tech-detection expectation that omits `icon: null`. No live feed request
  was made during verification.

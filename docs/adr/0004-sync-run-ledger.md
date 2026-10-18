# ADR-0004: Durable run ledger for ingestion sync

- **Status:** Accepted
- **Date:** 2026-10-06
- **Layer:** 1 (ingestion)
- **Supersedes:** the in-memory `running` flag and the `sync_state` last-run keys

## Context

Ingestion tracked sync state in two places, and both were wrong for a service that
can be restarted or run as more than one instance:

1. `NvdSyncService` and `CveFeedService` each guarded concurrency with a private
   `running` boolean, and `sync_state` rows `lastRunAt`, `lastRunCount`,
   `lastRunStatus` recorded the last result.
2. That flag was per-process. Two instances (or a PM2 cluster) would each start a
   sync for the same feed, and `assertIdle()` followed by setting the flag left a
   window where a second request could slip through before the flag was set.
3. Status did not survive a restart. After a restart the flag read `false` even
   while a run was in flight, so a duplicate could be started; and a run that died
   mid-flight left no record at all. CveFeed status in particular reported
   `lastStatus: "never"` after every restart, because its state was never persisted.

The failure mode this matters for is not cosmetic. Concurrent NVD ingest corrupts
the corpus: `processPage()` reads existing rows to decide insert-vs-update, so two
writers reading the same snapshot can both decide "insert" and race each other on
the CVE, CPE, and reference tables.

## Decision

Introduce `sync_runs`, an append-only table that is the authority on whether a
source may run, and make the database — not application memory — enforce that.

```sql
CREATE UNIQUE INDEX sync_runs_running_source_uniq
  ON sync_runs (source) WHERE status = 'running';
```

- `SyncRunService.begin()` is the single decision point and is atomic: it inserts a
  `running` row, and a concurrent caller gets Postgres `23505` rather than a second
  run. Everything else is a consequence of that one write.
- The claim is **per source**, so NVD and CveFeed never block each other.
- `heartbeat()` refreshes `heartbeat_at`. NVD heartbeats once per 119-day backfill
  window, CveFeed once per fetched page, so a long run is never mistaken for dead.
- A run whose heartbeat is older than `sync.staleMinutes` (default 30) is reaped to
  `failed` with an explanatory error, and the claim is retried. A killed worker
  therefore cannot block ingestion forever.
- `sync_state` is now only current-position data (`lastSyncEnd`, `backfillCursor`).
  Run history lives in `sync_runs`; the three old last-run keys were deleted.

### Reaping is a conditional write

The staleness check alone is not sufficient, and this was a real bug found while
implementing it. `begin()` reads the active run, decides it is stale, then writes.
The holder can heartbeat in between. An unconditional `UPDATE ... WHERE id = ? AND
status = 'running'` reaps a *live* run, which releases the claim while the original
worker is still ingesting — and the retry then starts a second concurrent ingest.
That is the exact failure the ledger exists to prevent.

So the reap re-checks staleness in the `UPDATE` itself
(`heartbeat_at <= staleCutoff`) and reports whether it affected a row. If it did
not, the holder proved liveness and `begin()` retries instead of stealing the claim.

For the same reason `finish()` updates only a row that is still `running`. Finishing
is a compare-and-set: a late completion from a reaped worker cannot overwrite the
recorded outcome, and `heartbeat()` on a closed row is a no-op that cannot reopen it.

### Event ordering

`succeed()` is recorded **before** `CORPUS_CHANGED` is emitted. This is safe by
design rather than by luck: `DomainEvents.emit()` catches and logs handler errors,
so a failing L2 re-match can never turn a committed ingest into a failed run.
Persisting these events for delivery is Layer 4 outbox work, explicitly out of scope.

## Consequences

**Good**

- Concurrency is correct across processes and restarts, enforced by the database.
- Status survives restart, and failures are visible with the actual error message
  instead of `never`.
- Run history is queryable: `GET /api/sync/runs` and `GET /api/cvefeed/runs`.
- A killed worker self-heals after the stale window instead of blocking ingestion.

**Costs and limits**

- `sync_runs` grows without bound; there is no retention job. Operators must prune
  old rows, and this is a known follow-up.
- The controllers still do a preflight `isActive()` check to return a clean `409`
  instead of leaking a `500`. That check is advisory only — it is racy by nature,
  and the authoritative guard is `begin()`. A race can still surface as `500`.
- Schema is created by `synchronize` locally. There is **no migration** for this
  table; production deployment needs one written before the table exists there.
- Only a `running` row is unique. Two sequential runs of the same source are
  expected and allowed.

## Verification

Temporary probes, since these predated any test harness (all removed afterwards):

- Raw entity/index probe: 11/11.
- Service probe: 16/16.
- Cross-process claim race — a **second Node process** racing the same source:
  5/5, including "exactly one RUNNING row survives" and "a different source is not
  blocked". This is the property that actually protects a multi-instance deploy.
- Service integration probe with stubbed HTTP and stubbed repositories, so the real
  corpus is never touched: 19/19.
- Reap race probe: 8/8, covering live-run protection, genuine reaping, claim
  release, and the finish compare-and-set.

Cross-process and reap-race behaviour was re-verified after the conditional-write
fix. Both fixes are a conditional write, which no type checker can see, so they now
have durable coverage in `src/core/sync/sync-run.service.spec.ts` (18 tests, added
2026-10-06) — including the two races that produced the bugs: a holder that heartbeats
between the staleness read and the reap, and a late completion arriving after a reap.
That suite is verified by mutation: reverting either conditional write makes it fail.
A regression suite for the probe scenarios that still need a live Postgres (the partial
unique index itself, and genuinely cross-process contention) is the obvious next step.
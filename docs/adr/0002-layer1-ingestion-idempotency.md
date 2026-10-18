# 0002 — Layer 1 ingestion idempotency

- **Status:** Accepted
- **Date:** 2026-10-05
- **Scope:** `src/modules/nvd/`, `src/core/entities/cpe.entity.ts`, `src/core/entities/reference.entity.ts`
- **Layer:** 1 — Vulnerability ingestion

## Context

Layer 1's contract is that a periodic fetch must persist vulnerabilities **without ever
writing the same record twice**. That contract was not being upheld, and it was not a subtle
edge case.

`extractCpes()` in `nvd.mapper.ts` appended one row per `cpeMatch` occurrence with no
deduplication. NVD repeats the same CPE match across many configuration nodes, so one CVE
routinely yielded hundreds of identical rows — `CVE-2018-18013` produced **907 copies** of a
single tuple. `nvd-sync.service.ts` deletes and re-inserts children per changed CVE, so every
re-sync faithfully rewrote the whole inflated set.

Measured against the live database before the fix:

| Table | Rows | Distinct tuples | Wasted rows |
| --- | --- | --- | --- |
| `cves` | 400,532 | 400,532 | 0 |
| `cpes` | 3,227,034 | 2,703,995 | **523,039** |
| `references` | 2,201,417 | 2,200,135 | 1,282 |

523k of 3.2M CPE rows — roughly 16% — were pure duplication, spread across 140,551 duplicate
groups spanning 38,367 CVEs. This also inflated the `IN (SELECT cpe.cve_id ...)` subquery that
CVE search uses to filter by product.

## Decision

Enforce the guarantee in three independent places, so no single missed check can produce a
duplicate.

### 1. Dedupe in the mapper

`extractCpes()` and `extractReferences()` now collapse on a `Set` keyed by the full row
identity. This is the cheapest layer: it stops the waste at the source, before it reaches the
database.

### 2. A DB-enforced unique index

Each child table gained a `dedup_key varchar(64)` column holding a SHA-256 of the identity
tuple, with a unique index on `(cve_id, dedup_key)`.

Two details drove this shape:

- **A plain unique index over the value columns would not work.** The version-range columns are
  nullable, and Postgres treats NULLs as distinct in unique indexes — two byte-identical rows
  with NULL bounds would both be accepted. A normalized key removes the NULL problem.
- **It is a hash, not the joined tuple.** A btree unique index over 3.2M rows of ~1 KB keys
  would run to gigabytes. 64 hex characters keeps the index small enough to stay cheap.

`references` is keyed on `(source, url)`, **not** `url` alone: the same URL legitimately appears
tagged by both the vendor feed and `nvd@nist.gov`, and collapsing those would destroy real
signal. `source` is nullable, which is the same reason the hash column exists.

### 3. `orIgnore` on the insert path

`chunkInsert()` gained an `orIgnore` flag, used for child inserts. If a concurrent writer wins
the race, the insert degrades to a no-op instead of aborting the whole ingest batch.

`asset_vulns` was deliberately left alone. It already carries `@Unique(['assetId','cveId'])` and
audits clean, but unlike `cpes`/`references` its rows hold human triage state (`status`,
`notes`), so collapsing rows there could discard review work.

## Consequences

- **The guarantee is now structural.** Verified against the live DB: a duplicate insert raises
  `23505`, and `orIgnore` absorbs it silently.
- **Historical duplicates were removed.** `cpes` went 3,227,034 → 2,703,995 (−523,039);
  `references` 2,201,417 → 2,200,135 (−1,282). `cves` and `asset_vulns` row counts were asserted
  unchanged throughout.
- **The repair was a one-off script, not a migration.** `scripts/repair-dedup.js` backfills
  `dedup_key` before enforcing `NOT NULL` and creating the indexes. TypeORM `synchronize` cannot
  do this: adding a `NOT NULL` column with no default to 3.2M existing rows fails outright. The
  script is idempotent and safe to re-run.
- **Storage reclaimed is roughly 523k rows**, plus the index overhead of the two new `dedup_key`
  columns.
- **Backfill cost is real.** The `cpes` backfill took on the order of 20 minutes. Any future
  schema change on these tables must budget for a comparable one-off, which argues for real
  migrations before the next one arrives.
- **`isUnchanged()` still short-circuits unchanged CVEs.** Re-running an ingest over an
  already-current window reads the feed and writes nothing. This is correct, but it means
  "idempotency verified" requires forcing the write path (backdating `modified`) — a test that
  only re-runs the normal path would pass without exercising the fix at all.

## Alternatives rejected

- **Dedupe only in the mapper.** Rejected: leaves nothing stopping a future writer, a
  concurrent run, or a manual insert from reintroducing duplicates.
- **Unique index over the value columns with `COALESCE` expressions.** Rejected: works, but is
  far more expensive to maintain than a 64-char hash column and harder to keep in sync with the
  mapper's identity definition.
- **Keying `references` on `url` alone.** Rejected: would merge the vendor's advisory with
  NVD's record of the same advisory, losing provenance.
- **Cleaning duplicates without preventing new ones.** Rejected: the duplication was
  systematic, so a cleanup alone would have let it grow back on the next sync.
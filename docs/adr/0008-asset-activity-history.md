# ADR-0008: Durable asset activity history

- **Status:** Accepted (implemented)
- **Date:** 2026-10-26
- **Scope:** asset lifecycle, findings, technology detection/matching, topology assignment, DAST, and Vault/auth-profile changes
- **Related:** [ADR-0003](0003-layer2-layer3-boundary.md), [ADR-0004](0004-sync-run-ledger.md), [ADR-0007](0007-operational-integration-events.md)

## Context

Asset detail had separate current-state views and a DAST scan list, but no durable,
unified timeline. Technology detection replaces its stored rows, and manual version
edits overwrite the previous version. Asset status/finding changes likewise kept no
asset-readable history. Scan reports already live in `scan_runs`, but were not part
of the asset's activity timeline.

## Decision

- Add append-only `asset_activity` rows keyed by `asset_id`, with an event category,
  action, outcome, timestamp, safe structured details, and optional reference ID.
  It deliberately has no foreign key to `assets`, so deleting an asset does not
  cascade-delete its audit history.
- Record asset lifecycle/field changes, assignment changes, finding status changes,
  technology inventory/version changes, non-no-op matcher changes, scan queue/start/
  terminal states, and Vault/auth-profile lifecycle actions. Write the history row in
  the same transaction as the corresponding persisted change where the producer has
  one. No secret values, ciphertext, credentials, scan URLs, or Vault metadata are
  copied into activity details.
- Keep `scan_runs` as the authoritative full scan report. Activity entries reference
  the scan ID and summarize status, time, coverage, and finding counts; the UI links
  to the existing full report endpoint.
- Expose a bounded, category-filterable cursor API at
  `GET /api/assets/:id/history`. The asset History tab renders a date-grouped feed,
  filters, older-event pagination, and links to complete scan reports.
- The additive SQL migration backfills existing scan runs and records a current
  asset/technology baseline. CVEM cannot reconstruct asset/technology changes that
  occurred before this history was enabled.

## Consequences

- History survives process restarts and remains readable even after an asset is
  deleted. The table is append-only and currently has no retention policy; operators
  should account for its growth.
- Repeated scheduled checks that produce no technology or match changes do not add
  noise. Detection failures, match skips, and scan failures remain visible.
- With `DB_SYNC=false`, deploy `scripts/migrate-asset-history.sql` before the app
  starts using the History endpoint. The migration is additive and safe to rerun.

## Verification

- Focused service tests cover pagination, transactional version/detection history,
  matching deltas, DAST queue/terminal records, and topology assignment; the browser
  fixture verifies filters, pagination, scan-report navigation, Arabic/English, and
  narrow viewport behavior.
- The deployed app is checked for container health and HTTP response after applying
  the migration.

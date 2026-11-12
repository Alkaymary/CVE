# ADR-0033: Assets as independent objects

- **Date:** 2026-11-09
- **Status:** Accepted. Code and migration script are implemented; the backfill has **not** run against the production database.
- **Amends:** ADR-0019 (project-to-asset relation), ADR-0001 (the single exposure score), `GLOSSARY.md` (project membership, detection vocabulary)
- **Scope:** `src/modules/assets/`, `src/core/entities/`, `src/core/tenancy/`, `scripts/migrate-asset-objects.sql`

## Context

An asset is the object every other feature hangs off, but four parts of it were still implicit:

1. **Project membership was one nullable column.** `assets.project_id` forced "at most one project", which contradicts ADR-0019. The same physical host can be relevant to a pentest project and to a remediation project in the same department.
2. **Detection overwrote itself.** `replaceTechs` deleted every row and inserted the new list. Nothing recorded that a run happened, what it saw, or when a technology appeared for the first time. A failed run left no trace except an activity entry.
3. **Two score scales.** `assets.service` computed a private score (sum of severity weights, bands at 40/20/8) while `exposure/risk.ts` implemented ADR-0001 (`findingRisk` weight, `exposureScore` 0-1000, bands at 700/400/200/50). The asset detail page already drew a 0-1000 meter from `assessment.score`, so the meter was fed a number from the other scale.
4. **`PATCH /api/assets/:id` dropped fields silently.** `UpdateAssetDto` had no `name` and no `parentAssetId`, and the global `whitelist` pipe discarded both without an error. An asset could not be renamed or reparented through the API.

Measured on 2026-11-09: department 1 held 11,739 findings in `public` against 6,544 in `ws_1`, and 9 asset names existed once per department as separate rows. The asset is per-department by design; nothing here merges departments.

## Decision

1. **`project_assets` is the project link.** A row is `(project_id, asset_id)` with a unique constraint, written in the same transaction as the asset. `assets.project_id` is a **transitional mirror**: it is still written so every current reader keeps working, and it will be dropped after the backfill is verified and readers move to the link table. `findAssetIdsByProject` reads the link table; `findByProject` still reads the mirror until that migration.
2. **Detection is append-only.** `asset_detection_runs` records one row per attempt: `status` (`succeeded` / `failed`), `detected_count`, `error_type`, `started_at`, `finished_at`. `asset_tech_observations` records what a successful run saw. Both are written inside the transaction that replaces `asset_techs`, so the history can never disagree with the inventory. A failed run writes a `failed` row and **does not touch** `asset_techs`; the previous inventory is returned unchanged.
3. **The manual technology fields stay.** Per the accepted option, `assets.vendor` / `product` / `version` remain a hand-entered entry beside the detected rows. Rule: detected rows are evidence and are only written by detection; the asset columns are operator input and are never overwritten by detection. Matching reads both, exactly as `exposure.service.confirmedCveIdsByAsset` already does.
4. **One score, from ADR-0001.** `AssetsService.computeAssessment` calls `findingRisk` per open finding and `exposureScore` over the weights, then maps `exposureBand` to the asset level (`minimal` → `none`, because the asset UI has no "minimal"). The private scale, `SEVERITY_WEIGHT` and `levelFromScore` are deleted. The exposure page and the asset page now answer with the same number.
5. **`PATCH` accepts the whole editable object.** `name` and `parentAssetId` join the DTO. `parentAssetId` is validated against the department, an asset cannot be its own parent, and both fields are part of the `asset.updated` change event.

## Consequences

- An asset can be renamed and reparented through the API instead of being silently ignored.
- A technology's first observation is answerable: `GET /api/assets/:id/detections` returns the runs, newest first.
- `assessment.score` changes meaning from a raw sum to 0-1000. Sorting still ranks assets in the same order (the mapping is monotonic), but the displayed number and the meter change. An asset with a single confirmed LOW finding now bands as `minimal`/`none`, which is the ADR-0001 answer, not a regression.
- Existing assets have no detection history until their next run. The link table is seeded from `assets.project_id` by the migration, so no membership is lost.
- Writing two project references (link + mirror) is a temporary inconsistency risk. It is contained because both writes happen in one transaction, and the mirror is only a read path.

## Migration

`scripts/migrate-asset-objects.sql` creates the three tables in `public` and in every `ws_<id>` schema, with foreign keys inside each schema and the same indexes, then seeds `project_assets` from `assets.project_id`. It is idempotent (`IF NOT EXISTS`, `ON CONFLICT DO NOTHING`).

Order of operations: run on a disposable database first, then on the dev stack, and only then on production after a tested backup. Do not run it on production as part of a code deploy without that backup.

## Open work

- Move `findByProject` and every remaining reader to `project_assets`, then drop `assets.project_id`.
- Backfill detection history is intentionally not invented: only real runs are recorded.
- The reconciliation of the `public` / `ws_<id>` split is ADR-0032's open work and is independent of this ADR.

# 0003 — Layer 2 / Layer 3 boundary and asset lifecycle

- **Status:** Accepted (implemented)
- **Date:** 2026-10-06
- **Scope:** `src/core/contracts/`, `src/core/events/`, `src/modules/assets/`, `src/modules/tech-detection/`, `src/modules/nvd/`, `src/modules/cvefeed/`, `src/modules/exposure/`
- **Layers:** 1 (ingestion) / 2 (asset lifecycle) / 3 (detection + matching)

## Context

Layer 1 (vulnerability ingestion) and Layer 2 (asset lifecycle) had a hard dependency cycle:

```
NvdSyncService ──> AssetsService.matchAll()        (after each sync batch)
CveFeedService ──> (same)
AssetsService  ──> VulnerabilityMatcherService ──> reads cpes/references   (Layer 1 data)
```

Layer 1 therefore could not be reasoned about, tested, or run without Layer 2, and Layer 2's
matching policy was smeared across three modules. The trigger was concrete: any change to
matching forced edits inside the ingestion path, and any ingestion retry risked re-running a
full asset re-match.

Two separate decisions were needed: how to break the cycle, and what "suspended" means for an
asset.

## Decision 1 — Invert the dependency with a domain event

Layer 1 no longer calls Layer 2. After a sync batch commits, it publishes
`corpus.changed` (`CORPUS_CHANGED`) onto `DomainEvents`; `AssetMatchOnCorpusChange` in Layer 2
subscribes and re-matches. Ingestion depends on the event bus and on nothing else.

- The bus lives in `src/core/`, is provided by a global `CoreModule`, and is intentionally
  in-memory: a single-process Nest app does not need more, and a real broker is premature.
- `DomainEvents.emit` **catches handler failures**. A committed ingest must not be reported as
  failed because a re-match blew up — the two have different correct answers on failure.
- Events are published only after a **positive** write count. A no-op run publishes nothing,
  so re-running an already-current window does not trigger a full re-match.

### Alternatives rejected

- **Keep the direct call.** Rejected: it is the cycle itself.
- **`forwardRef` / lazy module reference.** Rejected: resolves the DI cycle but keeps the
  architectural cycle — Layer 1 still knows Layer 2 exists, and a unit test of sync still has to
  stub asset matching.
- **A queue/broker now.** Rejected as premature: adds an operational dependency without
  changing the dependency direction.

## Decision 2 — The Layer 2/3 seam is contracts, not imports

Layer 3 (technology detection and vulnerability matching) is reached through two DI tokens
defined in `src/core/contracts/tech.contracts.ts`:

| Token | Purpose |
| --- | --- |
| `TECH_DETECTOR` | detect technologies behind a URL |
| `TECH_MATCHER` | match detected technologies against the CVE corpus |

`AssetsService` injects the interfaces. It does not name `TechDetectService` or
`VulnerabilityMatcherService`, which is what makes the boundary a real one and lets Layer 3 be
replaced or disabled without touching Layer 2.

### Failure semantics are part of the contract

These are the two rules that matter, and both are enforced where the risk lives:

- **A failed detection must not erase what was already known.** Techs are replaced only on a
  successful detect. An unreachable host leaves the asset with its previous techs intact rather
  than silently emptying the field.
- **A failed match must not delete findings.** The matcher writes the new match set first and
  prunes stale open findings only after that write succeeds. A query failure aborts before any
  prune, so a database problem cannot masquerade as "this asset is now clean."

## Decision 3 — `active` / `suspended`, not deletion

An asset is not deleted when it should stop being monitored. `AssetStatus` is
`active | suspended`, and the two states are deliberately asymmetric:

| | `active` | `suspended` |
| --- | --- | --- |
| Readable / listable | yes | yes |
| Findings retained | yes | **yes** |
| Included in matching | yes | **no** |
| Included in Exposure | yes | **no** |
| Assessment score | computed | `0` |

Suspended assets are **inert, not erased**. They stay readable so that audit history and triage
work survive, and they score `0` so they stop inflating exposure while remaining visible in the
asset list.

**Resume re-runs matching.** This is the non-obvious part. A suspended asset is skipped, so a
corpus that grows during the suspension will never reach it. On resume it is matched again,
otherwise the asset would re-enter exposure with a stale finding set and silently under-report.

`updatedAt` was added alongside the status so a suspension's effect can be reasoned about after
the fact.

### Alternatives rejected

- **Hard delete on suspend.** Rejected: destroys triage state and audit history, and is not
  recoverable from the UI.
- **Skip matching but keep exposure.** Rejected: an asset you are not monitoring would still
  drive your exposure score.
- **Drop and re-create findings on resume.** Rejected: loses `notes` and review state; a
  re-match that changed nothing should be a no-op on the data.
- **Matching suspended assets but excluding them from Exposure.** Rejected: costs work for
  something the operator has said to stop monitoring, and moves findings around in the corpus.

## Consequences

- The cycle is gone in both directions. Verified by an import-graph assertion over
  `src/modules/{nvd,cvefeed,cves}` vs `src/modules/{assets,topology}`: no Layer 1 file imports a
  Layer 2 module, and `NvdModule`/`CveFeedModule` no longer reference `AssetsModule`.
- Lifecycle behaviour is verified end-to-end against the running API: create → match → suspend →
  (findings retained, absent from exposure, score 0, matching refused) → resume → re-matched, with
  the exposure summary returning exactly to its baseline at every step.
- A URL-created asset is now detected **and** matched. `create()` previously ran detection only,
  so such an asset stayed unmatched until someone called `/match` by hand.
- `POST /assets/:id/{suspend,resume,match}` return **200**, not the NestJS default **201**:
  they are state transitions on an existing resource, not resource creation. The inconsistency
  with `POST /assets` (which correctly returns 201) is intentional.
- Events are in-process, so a re-match failure is logged and lost — there is no retry until a
  real broker exists. Mitigated by `POST /assets/:id/match` and the resume-triggered re-match.

## Resolution: Layer 3 is now a module

The deviation above is closed. Layer 3 is physically separate:

| Concern | Owner |
|---|---|
| `tech-detect.service.ts`, `vulnerability-matcher.service.ts` | `src/modules/tech-detection/` |
| `tech-matching.repository.ts` — CPE resolution, `asset_vuln` insert/prune | `src/modules/tech-detection/` |
| `TECH_DETECTOR` / `TECH_MATCHER` bindings, TypeORM `forFeature` | `TechDetectionModule` |
| Asset + tech CRUD, lifecycle, score/grouping orchestration | `src/modules/assets/` |

- `AssetsRepository` no longer injects `CpeEntity` and no longer exposes `findMatchingCveIds`,
  `findMatchingCveIdsFor`, `insertVulns`, or `pruneStaleOpen`. It holds Layer 2's own persistence only.
- `AssetsService` reaches Layer 3 exclusively through `TECH_MATCHER`. One addition to the contract was
  required: read-only `findMatchingCveIdsFor(criteria)`, because certainty scoring and technology
  grouping are Layer 2 presentation concerns that need a matching *answer*. It performs no writes —
  the same read-only intent, now expressed as an interface instead of a repository reach-through.
- `TechMatchingRepository` deliberately does **not** extend or reuse `AssetsRepository`. Doing so
  would also grant it `createAsset`/`updateAsset`/`deleteById` — write access to Layer 2's aggregate
  from a lower layer, which is the dependency this refactor exists to undo. It reads entities from
  `core/entities`, which are the shared model and not a layer violation.
- Verified by an import-graph assertion over all `src/` files: no L1→L2/L3, no L2→L1, no L2→L3
  implementation import, no L3→L2, no CPE-corpus reference in L2, no `AssetsRepository` reference in L3.
  Behaviour was confirmed by 42 runtime checks (lifecycle, scoring, grouping, detection, exposure
  regression) with the exposure baseline unchanged at score 385 / 211 findings / 13 assets.

## Follow-ups not covered here

- **SSRF.** Detection fetches a user-supplied URL from the server with no allowlist or timeout
  restriction. This is the largest outstanding risk in this area and needs egress controls.
- **`QueryFindingsDto` accepts `mitigated|closed`, but the exposure snapshot only loads
  `OPEN|TRIAGED`.** Filtering by those statuses silently returns nothing.
- **Duplicate assets** exist in the data (`bajat.net` and `https://www.bajat.net/`), which splits
  their findings across two scores. Lifecycle does not address deduplication.
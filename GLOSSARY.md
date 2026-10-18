# Ubiquitous Language

CVEM's domain vocabulary, aligned to the Tenable model where the concepts genuinely match.
Where we deliberately diverge, the reason is stated.

## Core concepts

| Term | Meaning | Model |
| --- | --- | --- |
| **Vulnerability** | An advisory about a weakness in a product, from NVD or CveFeed. Has CVSS, severity, CWE, references, CPEs. | `CveEntity` |
| **Finding** | One vulnerability confirmed to affect one asset. The central object of this system — not the CVE. | `AssetVulnEntity` |
| **Asset** | Something that can be attacked: a host, a domain, a URL, an application. Carries criticality. | `AssetEntity` |
| **Software / Technology** | A product detected on an asset, with a version and a confidence level. | `AssetTechEntity` |
| **Detection** | Evidence that a technology is present on an asset (static HTML or headless Chrome). | `AssetTechEntity` |
| **Match** | The set of CVEs whose CPE range covers an asset's version. Recomputed, never assumed. | derived |
| **Match set** | Every CVE id a successful match produced for one asset. Pruning is only safe when this is complete. | derived |
| **Exposure** | The set of findings that are still live, weighted by severity, certainty, criticality, status and age. A number, not a table. | derived |
| **Attack Surface** | The set of assets reachable through the infrastructure hierarchy — containers, services, tasks. | `ContainerEntity`, `ServiceEntity`, `TaskEntity` |
| **Exposure Score** | 0–1000, the mean exposure score of at-risk assets. The headline triage number. | derived, see ADR-0001 |
| **Priority** | 0–100, per-finding triage rank. Not the same as severity. | derived, see ADR-0001 |
| **Band** | The bucket a score falls into (`critical` / `high` / `medium` / `low`), for colouring and filtering. | derived |

## Finding lifecycle

```
open ──▶ triaged ──▶ mitigated ──▶ closed
 │           │            │            │
 └───────────┴────────────┴────────────┘
   only `open` and `triaged` contribute to exposure
```

- **open** — detected, nobody has looked at it yet.
- **triaged** — a human has accepted it and is working it.
- **mitigated** — a compensating control is in place, the underlying flaw may remain.
- **closed** — fixed or accepted as not applicable.

`mitigated` and `closed` are excluded from the exposure score. This is a deliberate choice:
mitigated does not mean fixed, and a metric that counts mitigated findings as risk pushes
analysts to close tickets rather than remediate. If that judgement proves wrong in practice,
it is one factor's weight in `risk.ts`.

## Certainty

| Value | Meaning |
| --- | --- |
| **confirmed** | The detected version falls inside the vulnerable range of a CPE match. Full weight. |
| **possible** | The product matched but the version could not be verified (unknown, masked, or inferred from markup). Weight `0.4`. |

`possible` is not noise. Most third-party findings arrive this way, and the distinction is what
keeps the top of the worklist honest.

## Attack surface hierarchy

```
Container ──▶ Service ──▶ Task / Thread ──▶ Website
                                          (Asset)
```

- **Container** — a master grouping such as a company or client environment.
- **Service** — a logical system inside a container, e.g. `wordpress-prod`.
- **Task / Thread** — one line of work inside a service, e.g. `Q2 audit`.
- **Website / Asset** — the attackable endpoint.

Assets can be linked directly to a service or to a task. When both are set, the task wins,
because a task is the more specific statement about who owns the asset.

## Asset lifecycle

```
active ──▶ suspended ──▶ active
```

- **active** — in scope. Matched against the corpus, scored, counted in exposure.
- **suspended** — deliberately out of scope *right now*, not dismissed. Findings are retained
  and the asset stays readable, but it is skipped by matching and scores `0`.

Suspending is not closing. It exists because a match can be lost while an asset is paused: the
CPE corpus grows, and on resume the asset is re-matched rather than trusted to be still accurate.
That is why resume re-matches, and why a match that *fails* leaves findings untouched instead of
pruning them — an unknown match set is not evidence of absence.

## Ingestion runs

| Term | Meaning |
| --- | --- |
| **Run** | One attempt to ingest from one feed. Has a kind, a status, counters, a duration and an error. |
| **Source** | The feed a run belongs to — `nvd` or `cvefeed`. The unit of concurrency. |
| **Kind** | Why the run happened: `incremental` (since the last sync), `backfill` (an explicit range), `daily`. |
| **Claim** | The exclusive right to run a source. Held by having the one `running` row for that source. |
| **Heartbeat** | A timestamp proving a run is still alive. Refreshed per NVD window and per CveFeed page. |
| **Stale run** | A `running` row whose heartbeat has gone quiet past `sync.staleMinutes`. Assumed dead. |
| **Reaping** | Converting a stale run to `failed` and releasing its claim, so a dead worker cannot block ingestion. |

A run's status is `running`, `succeeded`, or `failed`. A run is **ledger** state: it
records what happened, including across a restart. It is deliberately separate from
**sync position**, which is only `lastSyncEnd` and `backfillCursor` — where ingestion
got to, not what it did.

`running` is the only status that is unique per source. Sequential runs of the same
source are normal and expected; two *simultaneous* ones are a defect.

Reaping is a conditional write: a run that heartbeats while being reaped keeps its
claim. A stale check alone would let a live worker lose its claim and let a second
ingest start beside it.

## Layers

| Layer | Owns |
| --- | --- |
| **Ingestion** (L1) | CVE, CPE and reference records from external feeds. |
| **Asset lifecycle** (L2) | Assets, their technologies, findings, criticality and status. |
| **Detection / matching** (L3) | Reading a URL for technologies; resolving version ranges against the corpus. |
| **Outbound** (L4) | Delivery of findings to external systems. |
| **Presentation** (L5) | The GUI. Consumes the API only. |

Dependencies point one way, downward-to-nothing and outward from `core`. Layer 2 consumes Layer 3
through `core/contracts` (`TechDetector`, `TechMatcher`), never its classes. Layer 1 announces new
corpus data with a domain event rather than calling Layer 2 — an event is the only thing allowed to
point upward.

## Vocabulary we did not adopt

| Rejected | Why |
| --- | --- |
| "Alert" | Implies an event that happened. A finding is a standing condition. |
| "Ticket" / "Vulnerability management instance" | Implies a workflow tool we do not have. |
| "Plugin" | We do not run scans with plugins; NVD and CveFeed are feeds. |
| "Host" | Too narrow — assets include domains and URLs with no host of their own. |
| "Exposure Score" as a peer percentile | We have no peer group. The number is an internal ordering only. |
| "Sync status" as a boolean | A boolean cannot say *how* the last run went. A run has a status, counters and an error. |
| "Job" / "task queue" for ingestion | Ingestion is a run against a feed, scheduled and claimed in our own database. Layer 4 owns delivery. |
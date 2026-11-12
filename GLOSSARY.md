# Ubiquitous Language

CVEM's domain vocabulary, aligned to the Tenable model where the concepts genuinely match.
Where we deliberately diverge, the reason is stated.

## Core concepts

| Term | Meaning | Model |
| --- | --- | --- |
| **Vulnerability** | An advisory about a weakness in a product, from NVD or CveFeed. Has CVSS, severity, CWE, references, CPEs. | `CveEntity` |
| **Finding** | One vulnerability confirmed to affect one asset. The central object of this system — not the CVE. | `AssetVulnEntity` |
| **Asset** | Something that can be attacked: a host, a domain, a URL, an application. Carries criticality. | `AssetEntity` |
| **Software / Technology** | A product detected on an asset, with a version and a confidence level. `asset_techs` is the current inventory; the asset's manual `vendor`/`product`/`version` columns stay as a hand-entered entry beside it. | `AssetTechEntity`, `AssetEntity` |
| **Detection** | One attempt to observe the technologies on an asset (static HTML or headless Chrome). Every attempt is recorded, so "when did this technology first appear" stays answerable. | `AssetDetectionRunEntity`, `AssetTechObservationEntity` |
| **Detection observation** | A technology seen by one successful detection run. Append-only; the current inventory is derived from these plus manual entries. | `AssetTechObservationEntity` |
| **Match** | The set of CVEs whose CPE range covers an asset's version. Recomputed, never assumed. | derived |
| **Match set** | Every CVE id a successful match produced for one asset. Pruning is only safe when this is complete. | derived |
| **Exposure** | The set of findings that are still live, weighted by severity, certainty, criticality, status and age. A number, not a table. | derived |
| **Attack Surface** | The set of assets reachable through the infrastructure hierarchy — containers, services, tasks. | `ContainerEntity`, `ServiceEntity`, `TaskEntity` |
| **Exposure Score** | 0–1000, the mean exposure score of the assets that hold at least one confirmed finding. The headline triage number. | derived, see ADR-0001 and ADR-0020 |
| **Priority** | 0–100, per-finding triage rank. Not the same as severity. | derived, see ADR-0001 |
| **Band** | The bucket a score falls into (`critical` / `high` / `medium` / `low`), for colouring and filtering. | derived |
| **Account / Sub-account** | An authenticated user. A sub-account is governed by a parent account that can create it and edit its permissions and scope. | `UserEntity.parentUserId` |
| **Permission** | A named capability (`assets:update`, `findings:view`, `users:manage`). Admin holds the wildcard; other accounts use explicit grants or the role preset. | `UserEntity.permissions`, ADR-0011 |
| **Asset scope** | The assets an account may see and change. A union of direct asset grants and topology grants that expand to the assets beneath them. `scope_all` keeps an account unrestricted. | `UserAssetScopeEntity`, `UserTopologyScopeEntity` |
| **Workspace** | An isolated tenant owning its users, assets, topology, canvas and diagrams. Platform admins are cross-workspace; every other account belongs to one workspace. | `WorkspaceEntity`, `users.workspace_id` |
| **Workspace database** | A dedicated PostgreSQL database (`cvem_ws_<id>`) prepared per workspace. In phase 1 it is a bootstrapped standby; live data routing is the next phase. | `workspaces.database_name`, ADR-0013 |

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
| **confirmed** | The detected version falls inside the vulnerable range of a CPE match, or the CPE names that exact version. A CPE with no version (`-`, NA) confirms nothing; `*` (ANY) covers every version. Full weight. |
| **possible** | The product matched but the version could not be verified (unknown, masked, or inferred from markup). Weight `0.4`. |

`possible` is not noise. Most third-party findings arrive this way, and the distinction is what
keeps the top of the worklist honest.

Per ADR-0020 the two values are counted differently: `confirmed` findings build the exposure
score, while `possible` findings are counted, listed, filtered and ranked by priority but do not
raise the score. A large possible backlog is a verification task, and the confirmed rate reports
it as one.

## Department and project

- **Department** (internally `workspace`) - the tenant boundary: its own database, users,
  projects, assets and retention policy. Isolation is enforced at this boundary.
- **Project** - an organisational grouping inside exactly one department, with an owner
  and a lifecycle (`active` / `archived`). An asset reaches a project through a
  `project_assets` link, so one asset may serve several projects of the same department
  and a project never spans departments. `assets.project_id` remains a transitional
  mirror until the link backfill is verified (ADR-0033).

A department is not a project, and a project is not a topology container: containers
describe the attack surface, projects describe ownership, reporting and accountability.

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

## Integration events and delivery

| Term | Meaning |
| --- | --- |
| **Integration event** | A committed occurrence exposed to external subscribers under a stable `<resource>.<action>` name and a versioned payload schema. |
| **Resource event** | An integration event describing a committed vulnerability, asset, or finding mutation. A read is not a resource mutation. |
| **Resource operation** | The create, update, or delete lifecycle represented by a resource event. Suspending an asset is an update, not a deletion. |
| **Operational event** | A durable synchronization lifecycle, successful login, or user/scan/Vault creation notification. Operational actions such as login are not CRUD reads. Payloads exclude credentials and secret material. |
| **Event ID** | Identity of one domain occurrence, shared by every subscription that receives it. |
| **Outbox message** | Durable intent to deliver one event to one subscription. |
| **Delivery ID** | Identity of an outbox message. It stays unchanged across retries so receivers can de-duplicate. |
| **Delivery attempt** | One HTTP or SMTP send of an outbox message. Its number and `sentAt` can change while event identity stays fixed. |
| **Extension** | Control-plane configuration for one department: capability policy, AI override, SMTP transports, Telegram bots and department channels. Configured in the master console under `/api/workspaces/:id/extensions`, not in the department application. |
| **Extension policy** | Per-department flags that allow or refuse webhook, email, Telegram and AI capabilities without deleting existing channels or secrets (ADR-0031). |
| **Control-plane** | Operator configuration that does not expose tenant assets or findings. Extension settings are control-plane and do not require break-glass. |
| **Consume-plane** | Department-application surface: members receive notifications and may edit message-template wording; they do not create delivery channels or hold transport secrets. |
| **Department channel** | A webhook, email or Telegram subscription owned by one department. It receives only events raised inside that department. |
| **Platform channel** | A subscription with no department (`workspace_id` null). It keeps receiving every event, including corpus and operational events that belong to no department. Also called a **platform integration** when managed through `/api/delivery`. |
| **Department AI override** | The optional per-department API key, model, base URL, feature switches and daily request limit. While it is disabled the platform configuration applies unchanged. |
| **Department SMTP relay** | The optional per-department mail server (host, port, TLS, credentials, From). Email channels of that department use it instead of the platform relay. |
| **Workspace slug** | The unique, shareable identifier of a tenant. It identifies the workspace; it grants no access on its own. |
| **Access grant** | A one-time code carrying a role, a permission subset and a deadline. Only its SHA-256 hash is stored; redeeming it creates a membership with that expiry. |
| **Partial access** | The explicit permission subset a grant carries into another tenant. The membership's permissions narrow what the guest can do there, independent of their home tenant role. |
| **Department Telegram bot** | A bot owned by one department. Its token is verified and encrypted once; subscriptions under that department send through it. |
| **Telegram subscription** | One named group of chat IDs under a bot, with its own event filter and active flag. Suspending it stops sending for that group only. |
| **Master console** | Platform-administrator UI (`site/`) for departments, extensions, audit and grants. |
| **Department application** | Tenant-member UI (`public/`) scoped to one department's assets, findings and settings wording. |

## Audit

| Term | Meaning |
| --- | --- |
| **Audit event** | One occurrence: who did it, when, from where, the HTTP envelope, the redacted body, and the outcome. Stored in `audit_event`. |
| **Event name** | Stable key of the act (`assets.update`, `auth.login`). |
| **Envelope** | Method, endpoint, path, query, headers, IP, referer, origin, request body, uploads metadata, and response. |
| **Chained integrity** | Mutations, auth, access and security events hash-linked per department. |
| **Observed integrity** | Successful reads stored with the same envelope, without a per-row hash. |
| **Redacted value** | A secret field kept as a key with value `"<redacted>"`. Passwords, tokens and cookies are never stored in the clear. |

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

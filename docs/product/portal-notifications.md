# Portal and notification model

This describes how the platform is meant to work end to end, what each integration event
means, and which scenarios should send which message. It reflects the code as built
(ADR-0015, ADR-0016, ADR-0017); anything not implemented is listed under "Open decisions".

## 1. Surfaces and isolation

| Surface | Who | What it does |
|---|---|---|
| Master console (`:3200`, `site/`) | platform administrator | department registry, per-department workspace (overview, assets, members, extensions, settings, activity, reports), audit trail, break-glass |
| Department application (`:3100`, `public/`) | department members | assets, findings, topology for their own department only |
| Delivery engine | background | drains the outbox to webhook, email and Telegram |

- Every department has its own PostgreSQL schema (`ws_<id>`); the CVE corpus stays global.
- A platform administrator cannot read department data without an approved, time-boxed
  break-glass grant. Extension configuration is control-plane and does not need it.
- Department channels carry `workspace_id` and only receive events raised inside that
  department. Channels without a department are platform-wide and receive everything.

## 2. Extensions per department

| Extension | Levels | Notes |
|---|---|---|
| AI | one override row | key, model, base URL, daily limit, feature switches; disabled/inherited means the platform key |
| SMTP | default relay + named servers | subscriptions pick a server; the SMTP tab holds the default and the HTML template |
| Email | subscriptions | recipients, events, severity filter, server, active flag, own page |
| Telegram | bots → subscriptions | bot token verified once; each subscription has chat IDs, events, severity filter, active flag |
| Webhooks | subscriptions | signed, secret shown once, event + severity filter, SSRF-guarded |

Templates (`{{title}}`, `{{summary}}`, `{{badge}}`, `{{facts}}`, `{{descriptionBlock}}`,
`{{cpesBlock}}`, `{{event}}`, `{{deliveryId}}`, `{{attempt}}`, `{{sentAt}}`, `{{payload}}`)
live on the department SMTP settings and apply to every email regardless of the server used.

## 3. Event catalog

| Event | Fires when | Email title | Key content |
|---|---|---|---|
| `vulnerability.created` | a sync inserts a new advisory | `New advisory: CVE-…` | CVE, severity, CVSS, source, published, full description, affected CPEs |
| `vulnerability.updated` | an existing advisory is re-synced with changes | `Advisory updated: CVE-…` | same fields |
| `asset.created` | an asset is added | `New asset: name` | name, id, status, criticality |
| `asset.updated` | inventory fields or lifecycle change | `Asset updated: name` | status, changed fields |
| `asset.deleted` | an asset is removed (suspension is an update) | `Asset removed: name` | name, id, criticality |
| `finding.created` | a detected version matches a vulnerable range | `New finding on asset #id` | finding id, asset id, vulnerability id, status |
| `finding.updated` | triage status or notes change | `Finding #id updated` | status, changed fields |
| `finding.deleted` | a stale match is pruned | `Finding #id closed` | finding id, asset id |
| `sync.started` | an ingestion run starts | `Synchronization Started` | source, kind, status |
| `sync.succeeded` | a run finishes and commits | `Synchronization Completed` | processed, added, updated |
| `sync.failed` | a run stops before finishing | `Synchronization Failed` | source, kind, status |
| `auth.login` | a successful login | `Signed in: user` | user, role, id |
| `user.created` | an operator creates an account | `New user: username` | user, role, id |
| `corpus.changed` | a sync writes corpus records | `Vulnerability Corpus Updated` | records, source (one event per run) |

`integration.test` is not subscribable; it only exists for the test action.

## 4. Delivery semantics

- One outbox row per interested subscription per event, written inside the source
  transaction. A crash cannot lose an event that was committed.
- Filters, all applied at enqueue time: department scope → event list → severity
  (advisories only) → Telegram asset scope.
- Retries: up to 8 attempts with 30s→1h exponential backoff; a subscription is disabled
  after 20 consecutive failures. A message that is permanently rejected (4xx, auth,
  policy) is not retried.
- Throughput: 20 messages per 5s by default (`DELIVERY_BATCH_SIZE`, max 200). Email
  throughput is bounded by the SMTP provider, not by the queue.
- Secrets: SMTP passwords, bot tokens and AI keys are encrypted; a webhook signing
  secret is returned exactly once at creation.
- Observability: delivery history and per-channel stats are exposed by the delivery API;
  each message keeps its error text and attempt count.

## 5. Scenario playbooks

| Scenario | Events | Channel | Filters |
|---|---|---|---|
| New critical/high advisory to the SOC | `vulnerability.created` | email | severity `critical`, `high` |
| Daily ingestion awareness | `corpus.changed`, `sync.failed` | email or Telegram | none |
| Inventory watch | `asset.created`, `asset.deleted` | email or Telegram | none |
| Triage queue | `finding.created`, `finding.updated` | Telegram | event list; asset scope not yet exposed in the UI |
| Access monitoring | `auth.login`, `user.created` | email to a security mailbox | none |
| Machine integration | `vulnerability.*`, `finding.*`, `asset.*` | webhook | event list, severity |
| Preview before enabling | `integration.test` / vulnerability example | email test send | none |

## 6. Project owner alerts

Findings on an asset that belongs to a project also reach that project's owners. This is a
domain alert, not a subscription: it does not need an email subscription to exist.

- **Trigger:** the matcher reports the finding ids it inserted. `ProjectFindingAlertsService`
  batches them for 15 seconds per department and flushes once, so a corpus sync that adds
  hundreds of findings produces one digest per project.
- **Recipients:** the project owners in `project_owners` resolved to `people.email`. A
  project with no owner email still gets an alert row with `email_status = skipped` and the
  reason, so nothing is silently lost.
- **Relay:** the department relay configured in the project's Settings tab wins; the platform
  relay from the environment is the fallback. No relay means the row records
  `skipped` and the bell still shows it.
- **Message content:** project name and key, the number of new findings and affected assets,
  then one entry per finding with the asset name, the asset address, the affected component
  and its version (`(version not detected)` when the technology reports none), the advisory
  product that made the match, the CVE id and the severity. The digest is capped at 25
  entries and states the real total, for example `... and 12 more.`
- **Record:** `project_alerts` keeps the project, the accountable account, the counts, the
  announced items as JSON and the email outcome. `GET /projects/alerts` returns a member's
  own alerts, and a manager or administrator sees the department's. The bell merges them
  with the synchronization history and links to the project's Findings tab.
- **Composer:** `src/modules/assets/project-alert-message.ts` builds the subject, the text
  and the HTML from the item list and is covered by unit tests, so the wording and the
  escaping are verified without a database or a mail server.

## 7. Project settings: relay and message shape

A project manager opens Settings and finds two department-level controls next to the
project's own fields:

- **SMTP relay:** host, port, From address, username, password and the encryption choice.
  Saving a relay with a host and a From address enables it for the department; clearing
  either one disables it. Test connection, send a test message and reset to the platform
  default are offered, and each outcome is stated in the panel instead of a silent click.
  A manager may edit the department relay and the wording; the platform administrator keeps
  the same routes under the console.
- **Message shape:** the department email template used by every email channel
  (`subjectTemplate`, `htmlTemplate`) with the variable list and a preview rendered in a
  sandboxed frame.
- **Permissions:** `settings:view` reads both, `settings:manage` writes the relay, and the
  department manager is allowed to write its own wording through the membership check. The
  manager preset in the client and in `src/modules/auth/permissions.ts` must stay identical.

## 8. Decisions (control vs consume)

Closed by ADR-0031:

1. **Surfaces**: say **master console** (`site/`) and **department application**
   (`public/`). Do not use an ambiguous “portal” when describing who configures
   extensions. Extension = control-plane for one department; platform channel =
   `workspace_id` null via `/api/delivery`.
2. **Who configures channels**: console `admin` only under
   `/api/workspaces/:id/extensions`. The department application does not create,
   edit, test or delete delivery channels and must not call `/api/delivery`
   mutations. Managers edit **message templates** only (`settings:manage`).
3. **Permissions**: `integrations:manage` names console/platform delivery
   administration; it is not department self-service. `integrations:view` is
   awareness of outbound posture in the department app (status / templates link).
4. **Capability policy**: each department may disable webhook, email, Telegram or
   AI without deleting existing rows; disabled capabilities refuse create/enable
   and skip enqueue.

## 9. Open decisions

1. **CTA links**: emails carry no "open the finding" button because no public URL is
   configured. A `PORTAL_URL` setting would enable it.
2. **Per-CVE volume**: the severity filter exists, but there is no daily cap or digest.
   A large NVD run still produces one email per matching advisory.
3. **Finding detail**: finding events carry ids, not asset names or severity, so the email
   cannot say which asset or how severe. Enriching the payload at emit time is a decision.
4. **Telegram asset scope**: the schema supports it; the console form does not expose it.
5. **Department identity in emails**: the header says "CVEM", not the department name.
6. **Department SMTP in project Settings**: section 7 still describes manager relay edits;
   raw-platform v1 keeps SMTP transport mutation on the console extensions API
   (ADR-0017 / ADR-0031). Align or supersede section 7 when project Settings are
   revisited.

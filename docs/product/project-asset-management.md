# Project & Asset Management — product requirements and architecture

Status: accepted direction, implementation planned in phases
Owner: platform
Related: ADR-0014 (department project hierarchy), ADR-0015 (tenant isolation), ADR-0016 (schema per department)

## 1. Decision

CVEM positions itself as **ASM + Project Management** for a security team:

- inventory the digital surface of a project (assets, subdomains, services),
- assess exposure and turn it into findings, evidence and remediation,
- run the project itself (owners, team, agenda, assessments, reports),
- keep the data model ready for a full **PTaaS** offering (scoped tests, approvals,
  deliverables, customer-facing reports) without rebuilding the core.

Not in scope for the first release: billing, client self-service portals, scan
orchestration beyond the existing assessment runs, and per-project data residency.

## 2. Goals and non-goals

Goals

1. A project is the primary container: one workspace page answers "what is exposed,
   who owns it, what is late, and what changed".
2. A single asset inventory shared by projects; an asset can belong to several
   projects without duplication.
3. Exposure is not a vulnerability. The model keeps exposure, finding, vulnerability,
   evidence and remediation as separate, linked records.
4. Owners are business contacts, not necessarily platform users. Project members are
   platform users with a project-scoped role.
5. Everything is department-scoped (tenant schema), auditable, and safe to extend.

Non-goals

1. Replacing the existing CVEM corpus, matching engine or delivery channels.
2. Storing scanner raw output inside the operational tables (evidence files instead).
3. Deciding billing or licensing in this phase.

## 3. Personas

| Persona | Needs |
| --- | --- |
| Security lead | Exposure per project, remediation progress, overdue items |
| Pentester / analyst | Assets, subdomains, services, findings, evidence, agenda |
| Project manager | Owners, team, milestones, deliverables, approvals |
| Platform operator | Departments, users, tenant boundaries, audit |

## 4. Domain model

```
organization (text now, table later)
  └─ department (tenant, ws_<id> schema)
       ├─ projects ──< project_members >── users
       │     ├─ project_owners >── people
       │     ├─ project_assets >── assets (central inventory)
       │     │        ├─ subdomains ──< dns_records
       │     │        │        └─ ip_addresses
       │     │        └─ services ──< service_ports
       │     ├─ assessment_scopes
       │     ├─ agenda_items (milestones, tasks, meetings, deliverables, approvals)
       │     ├─ exposures ──< findings ──< evidence
       │     │                     └─ remediation_actions
       │     └─ reports / attachments
       └─ people (contacts registry)
```

Key decisions

1. **Assets are central.** `assets` stays the inventory. `project_assets` links an
   asset to projects with per-project metadata. `assets.project_id` is backfilled
   into `project_assets` and kept read-only until the cutover, then dropped.
2. **People are central too.** `people` holds contacts (owner, business, technical,
   security). `project_owners` and later `asset_owners` link them. A person is not a
   user account.
3. **Project members are users with a project role.** Tenant `memberships` still
   decide what a user may do in the department; `project_members` narrows it per
   project (admin, manager, analyst, viewer).
4. **Exposure ≠ finding ≠ vulnerability.** Exposure is an exposed surface needing
   assessment; a finding is a confirmed or suspected issue; a vulnerability is a
   confirmed weakness with CVSS/CWE/CVE; evidence stores the proof; remediation
   tracks the fix, owner and deadline.
5. **Subdomains and services are entities**, not text fields, because ports, DNS,
   TLS, technologies and scans attach to them.
6. **Agenda is work management**, not a calendar: one `agenda_items` table with a
   kind plus typed links to project, asset, subdomain or finding.

## 5. Entities (Phase 1–3)

### 5.1 Projects (extend `projects`)

| Field | Type | Notes |
| --- | --- | --- |
| id | serial | existing |
| workspace_id | int | tenant, existing |
| key | varchar(40) | project code, unique per department (existing `key`) |
| name | varchar(160) | existing |
| description | varchar(500) | existing |
| organization | varchar(160) | text until `organizations` lands |
| project_type | varchar(20) | web, mobile, infrastructure, mixed |
| environment | varchar(20) | production, uat, staging, development |
| status | varchar(20) | draft, active, on_hold, completed, archived |
| priority | varchar(10) | low, medium, high, critical |
| start_date / end_date | date | nullable |
| manager_user_id | int | administrative owner (existing `owner_user_id` becomes the account owner) |
| lead_user_id | int | technical lead |
| tags | jsonb | string array |
| owner_user_id | int | existing, kept: the accountable platform user |

### 5.2 People and owners

`people` (department-scoped): id, workspace_id, full_name, personal_phone,
work_phone, email, job_title, department, owner_type (business/technical/security),
responsibility, contact_preference (email/phone), is_active, timestamps.

`project_owners`: project_id, person_id, is_primary, unique(project_id, person_id).
Later `asset_owners` mirrors it for a single asset.

### 5.3 Project members

`project_members`: project_id, user_id, role (admin/manager/analyst/viewer),
unique(project_id, user_id). The tenant membership must exist; the project role
cannot exceed it.

### 5.4 Assets and links

`project_assets`: project_id, asset_id, environment, criticality, business_impact,
exposure_type (public/internal/restricted), status, first_seen, last_seen,
unique(project_id, asset_id).

`assets` gains: organization, owner_person_id, hosting_provider, business_impact,
exposure_type, first_seen, last_seen. Asset type and environment already exist in
spirit; confirm during migration.

### 5.5 Subdomains, DNS, IPs, services, technologies

`subdomains`: id, asset_id, name, root_domain, description, scope_status
(in_scope/out_of_scope), auth_type, http_status, tls_issuer, tls_expires_at,
waf, cdn, last_scanned_at, last_seen_at.

`dns_records`: subdomain_id, type (A/AAAA/CNAME/MX/TXT/NS), value, ttl.
`ip_addresses`: subdomain_id, address (inet), version, asn, country.
`services`: subdomain_id, port, protocol, service_name, product, version, tls.
`technologies`: subdomain_id or asset_id, name, version, category, confidence.

### 5.6 Exposure, findings, evidence, remediation

Reuse the existing `exposure` module where it already models findings; extend with:

- `exposures`: asset_id/subdomain_id, kind (admin_panel, open_database, exposed_api,
  default_credentials, misconfiguration, certificate, other), description, severity,
  confidence, status, first_seen, last_seen.
- `findings`: exposure_id nullable, vulnerability_id nullable, title, description,
  severity, confidence, status (open/triaged/accepted/fixed/retest), assigned
  person/user, due_at.
- `evidence`: finding_id, kind (request, response, screenshot, file, note), content
  or attachment, captured_at, captured_by.
- `remediation_actions`: finding_id, action, owner_user_id, due_at, status,
  completed_at, notes.

### 5.7 Agenda

`agenda_items`: project_id, kind (milestone, task, meeting, assessment, deliverable,
deadline, risk, approval, remediation_followup), title, description, priority,
status, assignee_user_id, due_at, starts_at, linked asset/subdomain/finding ids,
created_by, timestamps. Meetings add minutes as an attachment; approvals add a
decision and an approver.

Delivered shape (2026-11-03): one `project_agenda_items` table holds every kind, so a
milestone and a remediation follow-up share one list, one overdue rule and one query.
`cve_id` stays a typed column checked against the corpus, while assignees and assets are
sets in `project_agenda_item_assignees` and `project_agenda_item_assets` (one row per
pair, unique, replaced as a whole on save) because shared work has more than one owner
and can cover more than one asset. Every asset id must belong to the project and every
assignee must be an active account holding a membership in the department. `kind`,
`status` (planned, in_progress, blocked, done, cancelled) and `priority` (low..critical)
are validated server-side. Overdue is derived on read from `status` plus `due_at` and
never stored, so no background job has to rewrite rows and a stale row cannot report
itself on time. A date-only input is stored as the end of that UTC day for `due_at` and
the start of it for `starts_at`, and the UI formats those dates in UTC so the calendar
date never slides. Minutes, approvals and subdomain/finding links stay out of scope
until their own section lands.

### 5.8 Supporting

`assessment_scopes` (project, assets, allowed test types, windows, authorization
reference, valid_from/valid_to), `attachments`, `notifications`, `audit_logs`
(existing audit module).

## 6. Permissions

Two layers, both enforced server-side:

1. Tenant permission (existing): `projects:view`, `projects:manage`, `assets:*`,
   `findings:*`, `reports:*`, `users:manage`.
2. Project role from `project_members`: admin (everything in the project), manager
   (owners, agenda, scopes, reports), analyst (assets, exposures, findings,
   evidence), viewer (read-only).

Rules

- Opening a project requires `projects:view` plus a project membership, or
  `projects:manage` in the department for managers/administrators.
- A project role never grants more than the tenant role already holds.
- Removing a project member never touches the tenant membership.
- Every change is audited with project id, actor and before/after summary.

## 7. API surface (versioned under `/api`)

- `GET /projects` (list with health counters), `POST /projects`,
  `GET/PATCH/DELETE /projects/:id`
- `GET/POST /projects/:id/owners`, `PATCH/DELETE /projects/:id/owners/:ownerId`
- `GET /people`, `POST /people`, `PATCH /people/:id`
- `GET/POST /projects/:id/members`, `PATCH/DELETE /projects/:id/members/:userId`
- `GET/POST/DELETE /projects/:id/assets`
- `GET/POST /subdomains`, `PATCH /subdomains/:id`
- `GET/POST /exposures`, `/findings`, `/evidence`, `/remediation`
- `GET/POST /projects/:id/agenda`, `PATCH/DELETE /agenda/:id`
- `GET /projects/:id/health`

Every list supports pagination, filtering and sorting; every mutation validates its
DTO and writes an audit entry.

## 8. Project workspace (UI)

Tabs: Overview · Owners · Assets · Exposure · Findings · History · Agenda ·
Assessments · Reports · Documents · Settings.

- Overview: identity, health (assets, open risks, overdue tasks, completion),
  primary owner, recent activity. It also carries the asset map: the project's
  assets as a parent/child tree from `parent_asset_id`, drawn as a zoomable graph
  whose nodes print the confirmed findings per severity (C/H/M/L), with a link to
  the asset, and a link to the Assets tab when a branch is longer than the card
  draws (ADR-0027). The severity mix sits above the four figures in the rail beside
  the map.
- Owners: the project's contact people as cards, with primary/type badges, add/edit
  inline, and one-click linking of an existing contact.
- Assets: the project's assets with subdomain and service counts.
- Exposure/Findings: severity summary, filters, drill-down to evidence.
- History: new findings on the project's assets in three UTC windows (today, this week,
  this month), with the count on each window, a severity breakdown, and a paginated list
  of advisory, asset, severity, CVSS, status and discovery time. It reads
  `asset_vulns.created_at`, keeps every status and every asset, and states an empty window
  instead of printing an empty table (ADR-0026).
- Agenda: timeline plus table, overdue first.
- Settings: project fields, scope and authorization, archive.

## 9. Delivery phases

Phase 0 — foundation (this document)

- Adopt the direction; freeze the vocabulary; publish schema and phases.

Phase 1 — project identity, owners, team

- Extend `projects`; add `people`, `project_owners`, `project_members`.
- Project workspace with Overview and Owners & Team.
- Acceptance: create a project with type/environment/priority/dates/tags; add two
  owners (one primary) and three members with roles; health counters reflect assets
  and open findings; all changes audited.

Phase 2 — assets, subdomains, services

- `project_assets` with backfill from `assets.project_id`; subdomains, DNS, IPs,
  services, technologies; asset profile with history.
- Acceptance: one asset shared by two projects; a subdomain with DNS, IPs and three
  services; moving an asset between projects keeps findings.

Phase 3 — exposure, findings, evidence, remediation

- Separate records, severity/confidence, evidence attachments, remediation with due
  dates, project and asset exposure dashboards.
- Acceptance: an exposure without a CVE; a finding with evidence; remediation
  progress feeding project health.

Phase 4 — agenda, assessments, reports, notifications

- Agenda items with links, assessment scopes and authorization windows, reports and
  deliverables, escalation notifications.
- Acceptance: overdue task visible in health; a scoped assessment refuses an
  out-of-scope asset; a report exports to PDF.

Phase 5 — PTaaS readiness

- Client-facing roles, approvals, per-assessment deliverables and sign-off, without
  schema rewrites (all project data already carries project scope).

## 10. Tenancy and migration

- All new tables are tenant tables: create them in `public`, add them to
  `core/tenancy/tenant-tables.ts`, and create them in every `ws_<id>` schema with the
  same script pattern used by `migrate-tenant-schemas.sql`.
- New `projects` columns are added to `public` and to every existing department
  schema.
- `project_assets` backfill: `insert into project_assets (project_id, asset_id)
  select project_id, id from assets where project_id is not null` per schema.
- The legacy `assets.project_id` stays until the UI and matcher read from
  `project_assets`, then it is dropped in a dedicated migration.
- IDs are numeric per database; external references use UUIDs where an object may
  leave the platform (reports, evidence packs).

## 11. Risks and open questions

1. Asset duplication versus shared inventory is the largest migration risk; the
   backfill and the transitional column are the mitigation.
2. Project roles must not silently widen tenant permissions; every guard needs a
   test.
3. Evidence storage needs a size and retention policy before Phase 3.
4. Organizations are text in Phase 1; promoting them to a table affects grouping and
   reporting and should be decided before Phase 3.
5. The existing `exposure` module already produces findings from matching; Phase 3
   must reconcile its records with manual exposures rather than create a second
   truth.

## Implementation status

- Phase 1 API delivered (2026-11-02): `people` CRUD, `project_owners`, `project_members`,
  with tenant tables created in `public` and every `ws_<id>` schema and registered in
  `TENANT_TABLES`.
- Owners tab delivered (2026-11-02): owner cards with primary/type badges and
  Make primary / Remove, an inline Add owner form that creates the contact then links it,
  and one-click linking of existing contacts. The team table was removed on 2026-11-05:
  the tab is the project's people, and department membership stays in the console.
- Assets tab delivered (2026-11-02): KPI strip from the asset assessment, search plus
  criticality and status filters, a table that becomes a card list below 1024px, an
  Add asset form (`POST /assets` with `projectId`), and a searchable link-existing
  picker that saves the diff and an Unlink action that only detaches the asset.
  Viewers get a read-only surface; archived projects keep the inventory readable and
  hide the management controls.
- Assets tab is AJAX (2026-11-02): mutations replace only `#proj-assets-body` and never
  refetch the rail or the department inventory, the tab reads
  `GET /assets?projectId=<id>`, and the picker loads its inventory on first open and
  caches it. `GET /projects/sidebar` measures 14 ms instead of 981 ms because exposure
  snapshots and tech lookups are now scoped to the requested assets.
- Exposure tab delivered (2026-11-02): `GET /projects/:id/exposure` returns the project's
  scoped summary and a filtered findings page from a single exposure snapshot. The tab
  shows exposure score and band, findings with certainty split, assets at risk, confirmed
  rate, new this week, a severity donut, top exposed assets, AJAX severity/certainty
  filtering with paging, and a 14-day publication trend. The Findings tab now reads the
  same scoped data instead of filtering the department's top 100 in the browser.
- Dedicated creation page (2026-11-02): `#projects/new` replaces the rail's inline form.
  It collects identity (suggested and validated key, name, description), the accountable
  member from `GET /projects/owner-candidates`, one or more contact owners (created inline
  or picked from the department registry), and optional free assets. Submitting creates the
  project, links the assets and the owners, and lands on the overview. Deleting a project
  now clears its `project_owners` and `project_members` rows first.
- Projects mode (2026-11-02): inside `#projects*` the global sidebar is hidden on desktop and
  the 16rem project rail takes its place, with grouped status sections, compact icon rows,
  search, and a home control back to the app. Switching projects paints a skeleton workspace
  before the new project renders. Below 901px the app drawer is unchanged.
- Project logos (2026-11-02): `projects.logo_data_url` stores a PNG/JPEG/WebP data URL
  (200 KB encoded max) validated on create and update. The Settings tab and the creation
  page accept an upload cropped to 128px, and `ProjectView`/`ProjectSidebarItem` carry the
  logo so the header avatar and the rail icon show it without extra requests.
- Project folders (2026-11-02): `project_folders` (tenant) plus `projects.folder_id` group
  the rail into collapsible sections with create/rename/delete, per-folder `⋯` menus, and
  persisted collapse state. Projects move between folders from Settings or at creation;
  deleting a folder only ungroups its projects. Without folders the rail keeps the
  Active/Archived grouping.
- Assets by domain (2026-11-03): the Assets tab groups every asset under its registrable
  domain, each group collapsible with its subdomain/host count and certain findings.
  IPs, localhost and bare names stay as flat rows. Collapse state lives in
  `localStorage['cvem-asset-groups']`, and filters hide groups with no match without
  changing the matched count.
- Add-asset dialog (2026-11-03): the add form is a modal with Domain / URL / IP modes.
  Domain mode lists the department's existing registrable domains as chips, takes an
  optional subdomain and shows a live host preview; typing a full host in the subdomain
  field matches its domain instead of doubling it.
- Subdomains under an asset (2026-11-03): a fourth dialog mode picks a parent asset and
  turns a list of labels into hosts under it (`assets.parent_asset_id`), one request per
  label, with a live preview and partial-failure reporting. The tree indents those rows
  under their parent inside the domain group. The parent picker lists only apex domains
  (no subdomain assets, no IPs), and labels may also be typed as full hosts
  (`web.menta.ae`), which are normalised instead of doubled.
- Address detail (2026-11-03): the Assets Address column shows the host plus the
  reachability badge - HTTP status code, resolved IP and IP-geolocation flag - probed
  through `GET /assets/probe` four at a time and cached client-side. The flag follows the
  IP's country, so CDN-fronted hosts show the CDN country.
- Findings counts (2026-11-03): the Findings tab leads with four severity count cards
  (Critical, High, Medium, Low) taken from `summary.findings.bySeverity` in the same
  exposure response, each showing its share of all findings.
- Findings per asset (2026-11-03): below those cards the Findings tab lists one row per
  asset (Asset, C, H, M, L, Total) built from `summary.assetSeverity`, so the rows sum to
  the cards above.
- Per-asset severity (2026-11-03): the Assets table Findings column shows the confirmed
  C/H/M/L counts for each asset from `assessment.bySeverity`, rendered as `sev-seg` pills
  inside a neutral card frame (no severity-tinted card background). It matches the
  per-asset rows on the Findings tab, which use every open finding from
  `summary.assetSeverity`.
- Agenda tab delivered (2026-11-03): `project_agenda_items` (tenant table, created in
  `public` and cloned into every `ws_<id>` by `scripts/migrate-project-agenda.sql`) backs
  `GET/POST /projects/:id/agenda` and `PATCH/DELETE /agenda/:id`. The list response
  carries the items, the summary and the form options (the project's assets plus the
  department's active accounts), so a `projects:view` viewer fills the pickers without
  the platform user directory or the department-wide asset permission. The tab leads with
  four counters (overdue, due this week, open with the next due date, completion), then a
  timeline of up to five closest dated items, then the full table with client-side
  All/Open/Overdue/Done filters that hide rows in place and keep the count live. Create
  and edit happen in an inline composer inside the tab, not a dialog: one sheet with the
  identity fields, a kind/priority/status chip row, a searchable multi-select of the
  project's assets and a multi-select of the department's accounts, each with its own
  live count. The row actions mark an item done or reopen it, edit it, or delete it
  behind a confirm. Archived projects
  keep the agenda readable and hide every management control. `ProjectsService.overview`
  and `/health` now return the real agenda counters, and `agenda` is no longer listed in
  `notTracked`. Verified on the running container against project 18: GET/POST/PATCH/DELETE
  round-trip (a date-only due date stored as `23:59:59.999Z`, delete returning 204, the
  item count back to its baseline), 400 for an asset of another project and for an empty
  title, 400 from `POST` on an archived project (covered by the service tests), plus a
  Chromium pass with 30 measured DOM checks: KPI values 1 / 1 / 3 / 25%, three timeline
  stops, four rows with one overdue, filters switching `aria-pressed` and the visible
  counter to `1 / 4`, modal open with focus on the title, create / mark done / delete
  returning to four rows, keyboard activation of a filter chip, zero native `<select>`,
  zero horizontal overflow, and the table collapsing to cards at 390px. No console errors.
  Contrast was measured in the rendered page for every agenda chip, status, priority and
  flag pair (lowest 4.51:1) and the rendered text contains no emoji.
- Agenda links and inline composer (2026-11-04): assignees and assets became sets. The
  single `assignee_user_id` / `asset_id` columns were backfilled into
  `project_agenda_item_assignees` and `project_agenda_item_assets` and dropped by
  `scripts/migrate-project-agenda-links.sql` in `public` and every `ws_<id>`, so "who
  owns this" and "what does it cover" are plural without a parser between the UI and the
  database. The API accepts `assigneeUserIds` and `assetIds`, replaces each set in the
  same transaction as the item, and returns `assignees` / `assets` with names. Create and
  edit now happen in an inline sheet inside the tab instead of a modal, with a searchable
  asset picker, per-picker counts and a footer that states the selection. While the sheet
  is open it owns the page: the KPI strip, the timeline, the list and the item detail are
  hidden, and Cancel or Escape restores them while saving returns to the list with the new
  row. Verified on project 18: 12 API checks (two assignees and three assets on create,
  replacement on patch, a status-only patch keeping both sets, a foreign asset refused with
  400, delete restoring the baseline), 29 browser checks over the inline sheet,
  multi-select, search, table rendering and the phone layout, and 22 more for composing
  mode (only the composer visible, 896 px column on desktop, 324 px on a phone, Escape and
  Cancel restoring the agenda, save landing on the new row), with zero console errors.
- Agenda conversation and history (2026-11-04): every agenda item now opens inside the
  tab into a detail view with a conversation and a change log. `project_agenda_messages`,
  `project_agenda_message_files` and `project_agenda_events` are tenant tables, created by
  `scripts/migrate-project-agenda-thread.sql` in `public` and every `ws_<id>`. Any account
  with `projects:view` can post; only the author or a platform administrator can delete a
  message. A message may be text, up to three attachments, or both, bounded at 6 MB per
  file and 12 MB per message, and the type is read from the bytes (PNG/JPEG/GIF/WebP, PDF,
  DOCX/XLSX/PPTX, TXT/CSV/MD; SVG, HTML and legacy Office are refused). Files live beside
  the message in the department schema and are served with `nosniff` and a sandbox CSP,
  images inline and everything else as a download; the UI fetches them with the session
  and renders images from object URLs because an `<img>` cannot send the bearer token.
  The history stores the change itself (status, priority, assignment, assets, edited
  fields, messages) with the names as they were, so the client can print it in either
  language. Deleting a message needs the author, a project manager (`projects:manage`) or
  a platform administrator, is confirmed inline rather than with a browser dialog, and
  works on the first request after a restart because the item, its messages and its files
  are resolved on one data plane (department schema or control tables) per request.
  Verified: 32 API checks (attachment types and limits, refusals, inline versus
  download headers, author-only deletion, cascade with the item) and 30 browser checks
  (open/back with focus return, empty state, text and image messages, image rendering,
  activity pane, arrow-key tabs, delete, 390px layout, zero console errors).
- Project owner alerts (2026-11-04): a corpus update that lands new findings on a
  project's assets now produces one digest alert per project. The matcher reports the ids
  it inserted, `ProjectFindingAlertsService` batches them for 15 seconds per department,
  and `project_alerts` (tenant table) records the project, the accountable account, the
  counts, the announced items and the email outcome. The email goes to the project owners'
  contact addresses through the platform SMTP settings when they exist; without SMTP the
  alert is still recorded and shown in the notification bell, with `email_status` saying
  the mail was skipped and why. `GET /projects/alerts` lists the viewer's alerts - a member
  sees their own, a manager or administrator sees the department's - and each item opens
  `#projects/:id/findings`. Verified on project 10: deleting one matching finding and
  re-matching it wrote alert 2 with the CVE, severity and asset, counts 1/1, email
  `skipped` for missing SMTP, the finding restored (738 -> 738), and the bell listing the
  alert with the right link.
- Documents tab (2026-11-04): `project_documents` is the project binder. Documents are
  grouped into collapsible category sections (report, contract, evidence, policy,
  deliverable, other) in a fixed order, each header stating its count and the collapsed
  state kept in `localStorage['cvem-doc-groups']`. A row reads title, then its description,
  then a meta line with date/time, file name and size, then the signature line with the
  short SHA-256 and the uploader. Each row downloads and deletes with an inline confirm;
  uploading opens a sheet that takes over the page (file, title, category chips, note) and
  stores the file with a hash. Reading and downloading need `projects:view`, uploading and
  deleting need `projects:manage`, and an archived project keeps the binder readable. The
  file rules are shared with agenda attachments (`common/upload-file.ts`, detected from the
  bytes: images, PDF, DOCX/XLSX/PPTX, TXT/CSV/MD) with a 20 MB ceiling. Verified on project
  10: 15 API checks (upload 201, hash equality, byte-identical download, HTML refused, empty
  refused, another department 403, delete 204 back to baseline) and 24 browser checks
  (groups with counts, collapse and its persistence across a reload, row order, upload into
  a new group, download, delete collapsing an empty group, 390px, no console errors).
- Report archive (2026-11-04): every exported report is now stored, not only streamed.
  `report_exports` (tenant table created by `scripts/migrate-report-exports.sql` in `public`
  and every `ws_<id>`) keeps the bytes, the metadata that describes them (project, kind,
  period, format, language, title, filename, mime, size, covered window, issuer) and a
  SHA-256 of the content. Generation writes the archive before the response leaves, and
  the audit entry carries the export id and the hash. `GET /projects/:id/reports/exports`
  lists them (`reports:view`) and `GET /projects/:id/reports/exports/:exportId` returns a
  stored file (`reports:export`) with `attachment` and `nosniff`; a download reads the
  archived bytes rather than re-rendering, so an issued document cannot change when the
  inventory does. The reports tab gained an "Issued reports" section listing filename,
  kind, period, format, language, size, issue time, issuer and the short hash, with a
  download button and a refresh; a new export appends itself without a reload. Verified on
  project 10: 13 API checks (list, archive after export, hash equality with the issued
  bytes, byte-identical download, scoping to the project, 401 anonymous) and 7 browser
  checks (section, row metadata, download 195,370 bytes with the stored name, second
  export appended live).
- Report identity, summary card and stack columns (2026-11-04): every page now carries the
  department identity in a running header - the department logo and name from department
  settings, with the project and document id on the other side - in both the PDF (Chromium
  header template) and the DOCX (a Word header with the logo). The executive summary opens
  with a project card (project mark, name, status, owner name, job title, email, phone and
  organization) followed by a grid of eleven figures, each with its own one-line
  explanation: assets, active, suspended, distinct vendors, distinct products, detected
  technologies, findings, confirmed, possible, coverage and exposure score. The asset
  register drops status, vendor, product and version and gains technologies plus confirmed
  and possible findings per asset; the technology footprint gains a Stack column
  (infrastructure, runtime, framework, CMS, library, service, other) classified from the
  detected vendor and product by `tech-stack.ts`. Verified on project 10: a 32-page PDF
  where every page prints "International Smart Card QI" and one logo image, the summary on
  page 4, the register on page 5 with the new columns and none of the removed ones, and the
  footprint on page 6 with stack values; the DOCX carries a Word header with the same name
  and a media logo, plus the card, the columns and the stack values.
- Reports redesign and per-asset stacks (2026-11-04): the tab opens with an issued-documents
  hero (assets, technologies, findings, coverage) above a builder built around two kind cards
  and a numbered outline preview of the selected document. The inventory report gained a
  "Technology stack per asset" section: every asset owns a page with its host, criticality,
  status, technology table and version gaps banded in red, and an honest line when nothing
  was detected. The assessment alert keeps its per-asset section, so both documents can be
  read asset by asset. Verified on project 10: 18 browser checks (hero, two kind cards,
  numbered outline of 9 and 7 sections, window switching, both downloads, 390px) and a
  19-page PDF where each of the seven assets has its own page (8-14) and the stack facts sit
  on page 7; the DOCX carries the same section and page breaks.
- Create buttons for every reader (2026-11-04): the agenda and assessment add buttons are
  always rendered except on an archived project; an account without `projects:manage` sees
  them disabled with a title naming the missing permission instead of no button at all.
- Assessments tab redesign and assessment team (2026-11-04): the tab is now an overview
  card (coverage rate, meter, covered/uncovered/total, and four tiles for active,
  sanctioned, closing this week and assessors involved) above a two-column grid of
  engagement cards; the table is gone. Creating or editing takes over the page the same
  way the agenda composer does - the overview and the list hide, and the form shows
  Identity, Authorization and window, Assessment scope and Assessment team, with a search
  in each picker and live counts. `project_assessment_assessors` is a tenant join table
  (`scripts/migrate-project-assessment-assessors.sql` creates it in `public` and every
  `ws_<id>`); `assessorUserIds` is validated against active accounts that hold a
  membership in the department, replaced as a whole set in the same transaction as the
  scope, and every view returns `assessors` with names. Verified on project 10: 9 API
  checks (two assessors stored, replaced to one, a status-only patch keeping them, the
  cancelled record deleted) and 31 browser checks (overview, cards, focused form,
  sectioned fields, both pickers, counts, save, edit preselection, inline delete,
  390px single column, no console errors).
- Assessments tab delivered (2026-11-03): `project_assessments` plus the
  `project_assessment_assets` join hold the engagement kind, status, authorization
  reference and authorizer, and the window. The tab leads with four counters, filters by
  state, and offers create/edit in one modal with an asset scope picker; the service
  rejects a status past `planned` until the scope, reference, authorizer and window exist,
  and refuses writes on an archived project while keeping it readable.
- Reports tab delivered (2026-11-03): the tab builds a document from the project data and
  downloads it as PDF or DOCX. Two kinds (`assessment_alert`, `inventory_detail`), three
  periods (daily, weekly, monthly = the last 1, 7 and 30 UTC days including today), two
  languages. `GET /projects/:id/reports` returns the catalog with resolved windows and
  scope counts; `POST /projects/:id/reports` streams the file under `reports:export` and
  audits `project.report.export`. Nothing is stored: a report always reflects the data at
  the moment it is asked for.
- Assessment alert technologies (2026-11-03): the assessment-alert document gained a
  fourth section, "Technologies and version gaps", printed between the asset scope and
  the exposure aggregate. It opens with the counts (assets with technology, assets with
  none, technologies detected, technologies without a version, version coverage), then
  one block per asset - host, criticality, status, technology count, gap count - followed
  by that asset's vendor/product/version table and a sentence naming every technology
  whose detected version is missing. A technology with no version is a gap, never a
  wildcard, so it can neither confirm nor exclude an advisory (ADR-0021). Both renderers
  print the same blocks from the same model, and the contents list names the section. On
  project 18 the section reports 4 assets with technology, 6 without, 56 technologies,
  33 without a version and 41% version coverage; the first asset (22 technologies) is
  printed in full up to the 20-row cap with an honest truncation note. The assets-in-scope
  table also gained a Technologies column.
- Assessment alert layout (2026-11-03): every numbered section now starts on its own
  page, and inside the technology section each asset owns a page of its own - heading,
  facts, its technology table, then the gap sentence - so a record can never run into
  the next one. A technology row with no detected version is banded in red
  (`#FDECEC` behind `#B91C1C` bold text, measured 5.66:1) while the version cell still
  prints "Not set", so the gap is readable in black and white and colour is never the
  only signal. On project 18 the alert is 20 pages: cover, declaration, contents, one
  page per section, the technology summary, then the ten asset pages in name order,
  with no blank page.
- Still open in the project workspace: Documents tab, and adding project members from the
  UI (the API exists).
- Known issue found while testing: `InjectTenantRepository` resolves the control
  DataSource when the request runs outside the async store set by the JWT guard, so
  department rows written through the API currently land in `public` rather than the
  department schema. This predates the new tables; fixing it requires moving the store
  to an interceptor/middleware and backfilling post-migration rows. Until then the
  tenant tables exist but the application keeps using the control tables.
- Verified consequence of that issue (2026-11-03): the guard's `enterTenant`, which uses
  `AsyncLocalStorage.enterWith`, reaches only the first request a freshly started process
  serves. Restarting `cvem-app` and calling a project endpoint first returns
  `404 {"message":"Project 18 not found"}` because that one request reads the empty
  `ws_11` schema; every later request falls back to `public` and succeeds. Every
  department is marked `ready` with an empty `ws_<id>` schema, so this is a routing and
  migration gap, not an agenda defect: `GET /projects/18`, `/overview` and `/agenda`
  behave identically. It must be fixed together with the data migration rather than by
  pointing repositories at `public` again.

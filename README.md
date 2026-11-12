# CVEM

CVE storage and management system. CVEM ingests vulnerability data from NVD and CveFeed, detects technologies running on your assets, matches them against the vulnerability corpus, and turns the result into a prioritized list of findings with an exposure score.

## Features

- **Vulnerability ingestion** from NVD and CveFeed, with incremental sync, backfill, and a run ledger that survives restarts.
- **Asset inventory** for hosts, domains, URLs and applications, with criticality and an `active` / `suspended` lifecycle.
- **Accounts and access control**: roles, fine-grained permissions, parent/sub-accounts, and per-account asset scopes.
- **Workspaces (tenants)**: isolate assets, users, topology and diagrams per workspace with a platform-level switcher.
- **Asset activity history** with durable lifecycle, finding, technology/version, and matching events.
- **Technology detection** with Wappalyzer (bundled MV3 extension in the Docker image) and httpx/wappalyzergo running together, plus a built-in fingerprint fallback, producing versioned technology detections per asset.
- **CPE-based matching** of detected versions against vulnerable ranges, producing findings with `confirmed` or `possible` certainty.
- **Exposure scoring** that weights findings by severity, certainty, asset criticality, status, and age.
- **Attack surface hierarchy**: containers → services → tasks → assets, with diagrams.
- **AI analysis** (optional) of CVEs via DeepSeek, including DOCX report export.
- **Outbound delivery** to external systems through signed webhooks and SMTP email subscriptions, backed by a transactional outbox with retries and delivery history.
- **Web UI** served from `public/`, consuming the REST API under `/api`.

## Architecture

CVEM is a [NestJS](https://nestjs.com) application backed by PostgreSQL (TypeORM). The code is organized in layers with one-way dependencies:

| Layer | Modules | Responsibility |
| --- | --- | --- |
| L1 Ingestion | `nvd`, `cvefeed`, `cves` | CVE, CPE and reference records from external feeds |
| L2 Asset lifecycle | `assets`, `exposure`, `topology`, `diagrams`, `auth` | Assets, technologies, findings, scoring |
| L3 Detection / matching | `tech-detection` | Reading URLs for technologies |
| L4 Outbound | `delivery` | Delivering findings to external systems |
| Presentation | `public/` | Web GUI |

Shared contracts and domain events live in `src/core`. Layer 2 depends on Layer 3 only through the interfaces in `src/core/contracts`, and Layer 1 announces new corpus data with a domain event instead of calling upward.

Design decisions are recorded as ADRs in [`docs/adr`](docs/adr):

- [ADR-0001: Exposure scoring model](docs/adr/0001-exposure-scoring-model.md)
- [ADR-0002: Layer 1 ingestion idempotency](docs/adr/0002-layer1-ingestion-idempotency.md)
- [ADR-0003: Layer 2 / Layer 3 boundary](docs/adr/0003-layer2-layer3-boundary.md)
- [ADR-0004: Sync run ledger](docs/adr/0004-sync-run-ledger.md)
- [ADR-0005: CveFeed pagination and throttling](docs/adr/0005-cvefeed-pagination-and-throttling.md)

The domain vocabulary (finding, exposure, certainty, asset lifecycle, sync runs) is defined in [`GLOSSARY.md`](GLOSSARY.md). Technology detection is described in [`docs/tech-detection.md`](docs/tech-detection.md).

## Requirements

- Node.js 20 or later
- PostgreSQL 16 (or Docker, see below)
- Google Chrome or Chromium, if you use headless technology detection (Playwright Chromium is used by default)
- Docker, optional, for PostgreSQL

## Getting started

1. **Clone and install**

   ```bash
   git clone https://github.com/Alkaymary/CVE.git
   cd CVE
   npm install
   ```

2. **Start supporting services** (PostgreSQL)

   ```bash
   docker compose up -d
   ```

   Skip this step if you run your own PostgreSQL.

3. **Configure the environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set at least `DB_*`. Leave optional keys empty to disable those features.

4. **Run**

   ```bash
   npm run start:dev    # development, runs src/main.ts with ts-node
   # or
   npm run build && npm start   # production, runs dist/main.js
   ```

5. Open <http://localhost:3000> (or the value of `PORT`).

The REST API is served under the `/api` prefix.

## Docker deployment

The `app` container includes both the compiled NestJS backend (`dist/`) and the web frontend (`public/`), plus Chromium for browser-based technology detection. PostgreSQL data remains in the `pgdata` volume.

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

Open <http://localhost:3100>. The app is bound to localhost by default and restarts unless stopped. Its NVD incremental sync runs daily at 03:00 while the app container is running.

### Health, readiness and the production boot gate

`GET /api/health` answers liveness without touching any dependency. `GET /api/health/ready` runs `SELECT 1` with a two-second ceiling and answers `503` when the database is unreachable. The image healthcheck uses the readiness probe, so a container whose database is down is reported unhealthy instead of healthy behind a static page. Neither route is written to the audit trail.

With `NODE_ENV=production` the process refuses to start when `JWT_SECRET`, `CONSOLE_JWT_SECRET`, `ENCRYPTION_SECRET_KEY` or `ADMIN_PASS` are missing, too short, or still at a published development value. The error lists every problem at once and quotes no secret (ADR-0034). `TWO_FACTOR_ENCRYPTION_KEY` is checked against the data instead: it is required once any account has two-factor enrolled, because their stored secrets can only be opened by the key they were enrolled with.

### Second, isolated instance (development)

`docker-compose.dev.yml` runs a second stack beside the main one: project `cvem-dev`, containers `cvem-dev-*`, ports `4110` (app), `4310` (site) and `5850` (database, bound to localhost), its own volume `cvem-dev_pgdata`, and its own JWT signing secrets. It starts with an empty database and `DB_SYNC=true`, so the schema is created from the entities. Scripts that the production database has are not applied automatically; for audit parity apply them in this order: `migrate-audit-and-lifecycle.sql`, `migrate-audit-v2.sql`, `migrate-audit-event.sql`, `migrate-audit-trace-actor.sql`, `migrate-audit-actor-index.sql`.

Always pass the project name. Without `-p cvem-dev`, Compose targets the main stack:

```bash
docker compose -p cvem-dev -f docker-compose.yml -f docker-compose.dev.yml up -d --build --wait
docker compose -p cvem-dev -f docker-compose.yml -f docker-compose.dev.yml down
```

Do not copy the production database into this instance. It would carry live webhook, email and Telegram subscriptions, and this instance delivers to them. To reset the instance, run `down -v` with the `-p cvem-dev` flag; that deletes only `cvem-dev_pgdata`.

The master console is a separate service on <http://localhost:3200> (override with `SITE_PORT`). It signs in with its own console account (`users.realm = 'console'`, ADR-0029), kept separate from application accounts: set `CONSOLE_ADMIN_USER` and `CONSOLE_ADMIN_PASS` to create the first one on boot, then manage the rest from the Console accounts screen. It keeps the session in that tab only, and talks to the API through a same-origin proxy. From it you create a department together with its data schema, suspend or activate it, open its audit trail, verify the hash chain and export an evidence pack as JSON or CSV.

The console is English by default with an Arabic switch (persisted per browser); the switch flips the document direction as well.

Create a dedicated platform administrator for the console rather than sharing the seeded `admin` account, which may already require MFA:

```bash
curl -X POST http://localhost:3100/api/users \
  -H "Authorization: Bearer <admin token>" -H "Content-Type: application/json" \
  -d '{"username":"master","password":"<a strong password>","role":"admin"}'
```

An account with MFA enabled is still accepted — the console then asks for the six-digit code. HTML, CSS and JS are served with `no-cache` so a deploy cannot leave a stale login screen in the browser.

Set `JWT_SECRET`, `TWO_FACTOR_ENCRYPTION_KEY`, `ADMIN_PASS`, `DB_PASS`, and `ENCRYPTION_SECRET_KEY` in the ignored `.env` file before exposing CVEM beyond localhost. Keep the two-factor encryption key stable after authenticators are enrolled. The local fallback credentials/secrets are for development only. Change `APP_PORT`, `SITE_PORT` or `DB_DOCKER_PORT` to adjust host port bindings. On Windows the ranges reserved by Hyper-V and WinNAT move between reboots, so a container can suddenly fail with "ports are not available ... forbidden by its access permissions"; run `netsh interface ipv4 show excludedportrange protocol=tcp` and move the affected host port into a free band through `.env` instead of editing the compose defaults. Use `docker compose down` to stop the stack; do not add `-v` if you want to preserve database data.

## Configuration

All settings are read from environment variables (see `.env.example`).

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `CORS_ORIGINS` | empty | Comma-separated browser origins allowed to call the API. Empty means same origin only. |
| `TRUST_PROXY` | `false` | Express `trust proxy` value (`false`, a hop count, or an address/CIDR list). Set it only behind a real reverse proxy, or the audited client address is spoofable. |
| `AUTH_LOGIN_MAX_ATTEMPTS`, `AUTH_LOGIN_IP_MAX_ATTEMPTS` | `8`, `30` | Failed sign-in budget per account and per client address (ADR-0034). |
| `AUTH_LOGIN_WINDOW_MS`, `AUTH_LOGIN_LOCK_MS` | `900000`, `900000` | Counting window and lock duration for the sign-in throttle. |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | `localhost`, `5432`, `cvem`, `cvem`, `cvem` | PostgreSQL connection |
| `DB_SYNC` | `true` | TypeORM schema synchronization. Disable in production and use migrations. |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | empty, `12h` | Access-token signing and lifetime. Empty uses a development fallback, which production refuses. |
| `TWO_FACTOR_ENCRYPTION_KEY` | empty | Dedicated stable key for encrypting TOTP secrets. Empty derives a development key from `JWT_SECRET`. |
| `TWO_FACTOR_ISSUER` | `CVEM` | Issuer name shown by authenticator apps. |
| `NVD_API_KEY` | empty | NVD API key. Strongly recommended; raises the rate limit. |
| `NVD_DELAY_MS` | `6500` | Delay between NVD requests |
| `NVD_RESULTS_PER_PAGE` | `2000` | NVD page size |
| `WAPPALYZER_EXTENSION_PATH` | empty | Path to the Wappalyzer MV3 extension. Empty = discover the installed Chrome extension. |
| `CHROME_PATH` | empty | Custom Chromium binary. Empty = Playwright Chromium. |
| `TECH_DETECTION_TIMEOUT_MS` | `45000` | Per-page detection timeout |
| `TECH_DETECTION_SETTLE_MS` | `8000` | Wait for late-loading scripts |
| `ENCRYPTION_SECRET_KEY` | empty | Application-level key (64 hex chars) used to encrypt stored secrets such as Telegram bot tokens. Existing deployments: set it to the previous `DAST_SECRET_KEY` value. |
| `TENANT_SCHEMA_ROUTING` | `false` | Routes department reads, writes and background jobs to the department schema `ws_<id>` (ADR-0032). Leave `false` until the legacy `public` rows are reconciled into each schema; enabling it earlier shows older data. |
| `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`, `DEEPSEEK_BASE_URL`, `DEEPSEEK_TIMEOUT_MS` | empty / defaults | AI analysis. Empty key disables the AI panel. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | empty, `587`, `false` | SMTP relay used by email subscriptions. Empty host disables sending. |
| `SMTP_USER`, `SMTP_PASS` | empty | Optional SMTP authentication. Keep the password in the ignored `.env` file. |
| `SMTP_FROM` | empty | Sender address. Required together with `SMTP_HOST` to enable sending. |
| `SMTP_TIMEOUT_MS` | `10000` | SMTP connection, greeting, and socket timeout. |
| `TELEGRAM_BOT_TOKEN` | empty | Bot API token used by Telegram subscriptions. Empty disables sending. Keep the token in the ignored `.env` file. |
| `TELEGRAM_API_BASE` | `https://api.telegram.org` | Bot API base URL. Leave the default unless a local Bot API server is used. |
| `TELEGRAM_TIMEOUT_MS` | `10000` | Bot API request timeout. |

## Accounts, permissions and asset scope

`/#settings` (User management) lets an administrator create accounts and choose what each one may do. An account with the `users:manage` permission can also create sub-accounts; it sees only its own sub-accounts, can grant only permissions and assets it already holds, and cannot create administrators.

- **Permissions**: `assets:*`, `findings:*`, `technology:*`, `topology:*`, `cves:view`, `sync:*`, `integrations:*`, `reports:*`, `ai:use`, `settings:*`, `users:manage`. `admin` always holds the wildcard; other accounts use their explicit grants, falling back to the role preset when the list is empty.
- **Asset scope**: an account is either unrestricted (`All assets`) or scoped. A scoped account sees the union of directly assigned assets and every asset beneath an assigned container, service or task. Asset list, asset detail, activity history, finding updates, exposure summary/findings, the topology tree and AI asset scans all enforce the scope on the server.
- **Sub-accounts** belong to a parent account (`parent_user_id`) and are managed from the same screen.
- A scoped account that creates an asset automatically receives a direct grant for it.

## Workspaces

CVEM groups assets, topology, canvas elements, diagrams and users into workspaces (tenants). A platform administrator creates workspaces in `/#settings` → Workspaces and picks the active one from the top bar; "All workspaces" is a read-only cross-tenant view, and creations that need a tenant (assets, topology nodes, canvas elements) require a selected workspace. Members are pinned to their own workspace and never see the switcher.

- Existing data is assigned to a default workspace by `scripts/migrate-workspaces.sql`; the default workspace is seeded from `DEFAULT_WORKSPACE_NAME` (fallback: `International Smart Card QI`) when none exists.
- A workspace can be renamed, and deleted only when it has no users or assets. The default workspace cannot be deleted.
- Vulnerability intelligence, synchronization and integrations stay platform-level; delivery endpoints are restricted to platform administrators.
- Per-account permissions and asset scopes from the previous section still apply inside a workspace.

Each workspace has a unique shareable **slug** (`acme`, or `ws-xxxxxxxx` for non-ASCII names). A platform administrator, or a manager of that workspace, can issue a **one-time access grant** — role, explicit permission subset and a deadline — that an existing account redeems at `POST /api/workspaces/join` with `{ slug, code }`. Only the SHA-256 hash of the code is stored and the plaintext is returned once. The resulting membership expires with the grant, and the account keeps its other memberships, so it can switch between tenants. Accounts are still created only by an operator; a code never registers a new account. See [ADR-0018](docs/adr/0018-tenant-identifier-and-grants.md).

## Platform overview and workspace databases

Platform administrators get a **Platform overview** screen (`#platform`) that aggregates every workspace in one place: users, assets, findings (open / total), critical open findings, last activity, and database provisioning state. Each row can open the workspace (sets it active) or provision its database.

- `POST /api/workspaces/:id/provision` creates a dedicated PostgreSQL database `cvem_ws_<id>` when missing and bootstraps the tenant tables (assets, topology, diagrams, activity, empty corpus tables). The result is recorded as `pending` / `provisioning` / `ready` / `failed` on the workspace and shown in the dashboard.
- Provisioning runs with the application database credentials (the Compose role has `CREATEDB`); no Docker socket or container privileges are needed.
- Deleting an empty workspace drops its `cvem_ws_*` database.
- **Current limitation:** the dedicated database is a prepared standby. Live tenant data is still served from the control database, so phase 1 alone does not isolate rows per database. Routing tenant data into the per-workspace database is the documented next phase (see ADR-0013). Per-workspace database backups become authoritative only after that routing lands.

## Two-factor authentication
CVEM supports RFC 6238 time-based one-time passwords for authenticator apps. Administrators can mark an account as requiring two-factor authentication when creating or editing it. On the first password login, that user receives a five-minute setup challenge, scans the displayed QR code, confirms a six-digit code, and receives ten single-use recovery codes. Users can also enroll, inspect recovery-code count, or disable an optional authenticator from `/#settings`; disabling requires the current password and a valid code.

TOTP secrets and pending enrollment secrets are encrypted at rest with AES-256-GCM. Recovery codes are stored only as salted hashes. A successful TOTP time step cannot be replayed, invalid attempts are rate-limited in the database, and a session is issued only after the second factor is verified. Keep `TWO_FACTOR_ENCRYPTION_KEY` stable after enrollment so stored secrets remain decryptable.

## Webhook, email and Telegram integrations

Open `/#integrations` to manage any channel. Webhooks support create, edit, enable/disable, signed test delivery, secret rotation, deletion, delivery history, and manual retry. Email and Telegram subscriptions support create, edit, enable/disable, test delivery, deletion, delivery history, and manual retry. All channels filter events through an EVENT + OPERATION matrix: vulnerability, asset and finding mutations; synchronization start/success/failure; successful login; and user creation. Only implemented operations are offered. Notifications exclude credentials and secret material. The signing secret is returned only when created or rotated. Event names, JSON Schemas, envelope identity, and the receiver contract are documented in [`docs/webhooks.md`](docs/webhooks.md) and exposed at `GET /api/delivery/events`.

The webhook list at `/#integrations/webhooks` supports name/URL search, enabled/paused filters, and a separate delivery-log tab. The latest-message column reflects only the loaded 100-message log, not endpoint health. Add an endpoint at `/#integrations/webhooks/new` or edit one at `/#integrations/webhooks/edit/:id`: destination, event selection, then review. Selected-event mode requires an explicit selection; all-event mode includes future events. Drafts stay in memory and are saved only at the final step. Creation shows the signing secret once, masked by default. Email management is unchanged.

Run `node scripts/test-webhooks-ui.mjs` for the isolated Chromium UI regression suite (installed Google Chrome required). It mocks every API request, sends no real webhooks, and saves screenshots/static gate harnesses under the local temporary `opencode/cvem-webhooks-qa` directory. The shared generated stylesheet `public/design-tokens.css` is rebuilt with `node scripts/build_tokens.mjs --in tokens --out public/design-tokens.css --check`; no frontend framework or build step is required to serve the UI.

Email subscriptions manage named recipient groups and event filters through the same durable outbox. Configure SMTP through the environment for a platform relay, or per department on the extensions page. A department can also add several named SMTP servers and choose one per email subscription; the relay configured in the SMTP tab stays the department default. Then use the test action to queue a real message and inspect its outcome in the delivery log. Every subscription can narrow advisory events to `critical`, `high`, `medium` or `low`; events without a severity are never filtered. The same page carries an optional HTML message template: `{{title}}`, `{{summary}}`, `{{badge}}` and `{{facts}}` are translated per event, `{{descriptionBlock}}` and `{{cpesBlock}}` render the full advisory description and every affected CPE, while `{{event}}`, `{{deliveryId}}`, `{{attempt}}`, `{{sentAt}}` and `{{payload}}` expose the raw context, plus a synchronous test send to one address (a vulnerability example or a generic event). The adopted alert design lives in [docs/email-templates/01-critical-alert.html](docs/email-templates/01-critical-alert.html). SMTP passwords are never returned by the API.

Departments own their extensions from the master console (`/#/departments/:id/extensions`). A channel created there carries `workspace_id` and receives only events raised inside that department; a subscription with no department stays a platform channel and keeps receiving everything. The same page stores an optional per-department DeepSeek key, model, base URL, daily request limit and feature switches: a missing row means the platform configuration applies, and a disabled row inherits it too. It also stores an optional SMTP relay for that department (host, port, implicit TLS, username, encrypted password, From address); email channels of that department send through it, and the platform relay from the environment is the fallback. Telegram is configured in two levels: a department bot (token verified against Telegram once and stored encrypted) and subscriptions under it, each with its own chat IDs, event filter and suspend switch. The add/edit page lists the chats that recently talked to the bot — with names and avatars — as selectable cards, and any ID can still be resolved manually through `getChat`; resolved names are stored with the subscription so the list reads `Name (id)`. Keys, SMTP passwords and bot tokens are sealed with `ENCRYPTION_SECRET_KEY` and never returned; the console only learns whether one exists. These settings are control-plane routes (`/api/workspaces/:id/extensions`), so they do not require break-glass, which still protects `/api/ai` and `/api/delivery`. See [ADR-0017](docs/adr/0017-department-extensions.md).

## Database migrations

With `DB_SYNC=false` the schema is changed only by the files in `scripts/`. They run through one command, in the order declared by `scripts/migrations.json`, and what ran is recorded in the `schema_migrations` table (ADR-0035):

```bash
docker compose exec -T app node dist/tools/migrate.js --status   # what is applied, what is pending
docker compose exec -T app node dist/tools/migrate.js --dry-run  # the plan, changes nothing
docker compose exec -T app node dist/tools/migrate.js            # apply the pending files
```

The first run against a database whose schema is already current uses `--baseline` instead of applying: it records every listed file as applied without running it, so the ledger starts from reality.

```bash
docker compose exec -T app node dist/tools/migrate.js --baseline
```

Rules the runner enforces rather than assumes:

- A `migrate-*.sql` file that is not listed in `scripts/migrations.json` stops the run; a listed file with no file on disk does the same. Nothing is skipped silently.
- Each applied file's checksum is stored. Editing an applied file is refused — add a new migration instead.
- CRLF and LF checkouts produce the same checksum, so a Windows and a Linux clone agree.
- Each file runs as its own statement batch, exactly like `psql -f`: files that open `BEGIN`/`COMMIT` stay atomic, the others are written to be re-runnable. A file that fails is not recorded, and the message says so.

The scripts add TOTP enrollment fields, email subscriptions, outbox channel/event-envelope columns, asset activity history, persisted infrastructure-canvas items, workspace and project tables, and their indexes. The asset-history migration backfills existing scan runs and records a current technology baseline; changes from before history was enabled cannot be reconstructed. The base application tables are not created here — the runner extends an existing schema.

## Backups

`npm run backup` (or `node scripts/backup-db.mjs`) writes a full logical dump into `backups/cvem-<timestamp>.dump`, in PostgreSQL custom format with compression. The dump is produced inside the `db` container and copied out with `docker cp`, so the bytes never pass through a text pipe on the host. The folder is gitignored.

Restore is a deliberate, destructive act and is therefore documented rather than scripted. Run it against a scratch database first and check the dump with `--list` before touching the live one:

```bash
# What is inside a dump
docker cp backups/cvem-<stamp>.dump cvem-db:/tmp/restore.dump
docker compose exec -T db pg_restore --list /tmp/restore.dump

# Restore into the live database (stops nothing; expect lock contention or stop the app first)
docker compose exec -T db pg_restore -U cvem -d cvem --clean --if-exists /tmp/restore.dump
docker compose exec -T db sh -c "rm -f /tmp/restore.dump"
```

Backups are only trustworthy if they are restored and read back. The `--list` check above proves the archive is readable; a full restore into `cvem_itest` proves it is complete.

## Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Run the app from source with ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled app |
| `npm run typecheck` | Type-check without emitting |
| `npm test` | Run unit tests (`*.spec.ts`) |
| `npm run migrate` | Apply pending migrations; run it inside the app container (see Database migrations) |
| `npm run migrate:local` | Run the migration tool from the host with `.env` loaded |
| `npm run backup` | Write a full `pg_dump` backup into `backups/` (see Backups) |

The `start` and `start:dev` scripts use Windows `set` syntax to configure the CA bundle and TLS cipher options. On Linux or macOS, export `NODE_EXTRA_CA_CERTS` and `NODE_OPTIONS` manually before running `node dist/main.js`.

## Project structure

```
src/
  core/            shared contracts, entities, domain events, sync run service
  config/          environment configuration
  common/          pagination and shared utilities
  modules/
    ai/            CVE analysis (DeepSeek) and DOCX reports
    assets/        asset inventory and lifecycle
    auth/          JWT authentication, users, permissions, and asset scopes
    workspaces/    tenant management and workspace membership
    cvefeed/       CveFeed ingestion client
    cves/          vulnerability query API
    delivery/      outbox, webhooks, SMTP email, signing
    diagrams/      attack surface diagrams
    exposure/      findings, risk scoring
    nvd/           NVD ingestion client and sync
    tech-detection/ Wappalyzer detection and CPE matching
    topology/      container / service / task hierarchy
public/            web UI (HTML, CSS, JS, vendored libraries)
docs/              architecture decision records and design notes
scripts/           maintenance scripts
tools/             PowerShell helpers for starting and stopping the app
```

## Security

- Never commit `.env`, certificates, or API keys. `.gitignore` already excludes `.env`, `certs/`, `node_modules/`, `dist/`, and log files.
- The default Docker credentials are for local development only. Change them before exposing any service. A production boot with the development secrets is refused, not warned about (ADR-0034).
- Sign-in is throttled per account and per client address; the API answers `429` with `Retry-After` when the budget is spent. The counters are process-local, so a restart clears them.
- Report security issues privately to the maintainers rather than opening a public issue.

## Contributing

1. Read [`GLOSSARY.md`](GLOSSARY.md) and the relevant ADRs before changing domain logic.
2. Keep changes within a layer, and respect the dependency direction described above.
3. Add or update `*.spec.ts` tests for behavioural changes, and run `npm run typecheck && npm test`.
4. For architectural decisions, add a new ADR under `docs/adr/`.

## License

No license has been specified. The project is currently private (`"private": true` in `package.json`). All rights reserved by the author until a license is added.

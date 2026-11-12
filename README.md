<p align="center">
  <img src="public/logo-mark.png" alt="Xeander" width="96" height="96" />
</p>

<h1 align="center">Xeander</h1>
<p align="center"><strong>CVE Storage &amp; Vulnerability Exposure Management</strong></p>
<p align="center">Ingest vulnerabilities, inventory assets, detect technologies, match vulnerable versions and deliver prioritized findings with an exposure score.</p>

<p align="center">
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-20-339933" alt="Node.js 20" /></a>
  <a href="https://nestjs.com/"><img src="https://img.shields.io/badge/NestJS-10-E0234E" alt="NestJS 10" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.7-3178C6" alt="TypeScript 5.7" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-16-4169E1" alt="PostgreSQL 16" /></a>
  <a href="https://typeorm.io/"><img src="https://img.shields.io/badge/TypeORM-0.3-FF4713" alt="TypeORM 0.3" /></a>
  <a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-2496ED" alt="Docker" /></a>
</p>

---

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5 16 12l-6 3.5z"/></svg> Quick start

Prerequisites: **Node.js 20+**, **PostgreSQL 16** (or Docker), and Chrome/Chromium for browser-based technology detection.

```bash
git clone https://github.com/Alkaymary/CVE.git
cd CVE
cp .env.example .env      # then set DB_* (and any integration keys you use)
npm install

# PostgreSQL via Docker (skip if you have your own):
docker compose up -d

npm run start:dev         # development from source
# or: npm run build && npm start
```

Open <http://localhost:3000>. The REST API is served under `/api`.

### Docker

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

| Service | URL (default) | Notes |
| --- | --- | --- |
| Application + Web UI | <http://localhost:3100> | NestJS backend (`dist/`) and `public/`, plus Chromium |
| Master console | <http://localhost:3200> | Separate service with its own console account |
| PostgreSQL | `localhost:5439` | Data kept in the `pgdata` volume |

Ports are overridable through `APP_PORT`, `SITE_PORT` and `DB_DOCKER_PORT` in `.env`.

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg> Features

- **Vulnerability ingestion** from NVD and CveFeed with incremental sync, backfill and a crash-safe run ledger.
- **Asset inventory** — hosts, domains, URLs and applications with criticality and an `active` / `suspended` lifecycle.
- **Technology detection** (Wappalyzer, httpx, built-in fingerprints) and **CPE matching** into versioned findings.
- **Exposure scoring** weighted by severity, certainty, criticality, status and age.
- **Attack-surface hierarchy** — containers → services → tasks → assets, with diagrams.
- **Accounts, roles and permissions** with per-account asset scopes and two-factor authentication.
- **Workspaces (tenants)** — isolated assets, users and topology, with a self-serve account home.
- **Plans and entitlements** — per-plan limits (assets, scans, SMTP, email, members) enforced with `402`.
- **Outbound delivery** — signed webhooks, SMTP email and Telegram through a transactional outbox with retries.
- **AI analysis** (optional, DeepSeek) with DOCX report export.
- **Observability** — `/api/health`, `/api/health/ready` and Prometheus metrics at `/api/metrics`.

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/></svg> Architecture

CVEM is a [NestJS](https://nestjs.com) app backed by PostgreSQL (TypeORM), organized in layers with one-way dependencies:

| Layer | Modules | Responsibility |
| --- | --- | --- |
| L1 Ingestion | `nvd`, `cvefeed`, `cves` | CVE, CPE and reference records from external feeds |
| L2 Asset lifecycle | `assets`, `exposure`, `topology`, `diagrams`, `auth` | Assets, technologies, findings, scoring |
| L3 Detection / matching | `tech-detection` | Reading URLs for technologies |
| L4 Outbound | `delivery` | Delivering findings to external systems |
| Presentation | `public/` | Web GUI |

Shared contracts and domain events live in `src/core`. Layer 2 reaches Layer 3 only through `src/core/contracts`; Layer 1 announces corpus changes with a domain event instead of calling upward.

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h5M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="11" cy="17" r="2"/></svg> Configuration

All settings come from environment variables — see [`.env.example`](.env.example). The essentials:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASS` / `DB_NAME` | `localhost` / `5432` / `cvem` / `cvem` / `cvem` | PostgreSQL connection |
| `DB_SYNC` | `true` | TypeORM schema sync; disable in production and use migrations |
| `JWT_SECRET` | empty | Access-token signing key (production refuses a development fallback) |
| `ENCRYPTION_SECRET_KEY` | empty | Key (64 hex chars) for stored secrets such as Telegram tokens and SMTP passwords |
| `NVD_API_KEY` | empty | NVD API key; raises the rate limit |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | empty / `587` | Email relay; empty host disables sending |
| `TELEGRAM_BOT_TOKEN` | empty | Bot API token; empty disables sending |
| `DEEPSEEK_API_KEY` | empty | Enables AI analysis when set |
| `TENANT_SCHEMA_ROUTING` | `false` | Routes department data to the `ws_<id>` schema |

Keep all secrets in the ignored `.env` file. Never commit it.

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/></svg> Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Run from source with ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled app |
| `npm run typecheck` | Type-check without emitting |
| `npm test` | Run unit tests (`*.spec.ts`) |
| `npm run backup` | Write a full `pg_dump` into `backups/` |
| `npm run healthcheck` | Exit-code health probe for cron/CI/monitors |

Database migrations run through `scripts/migrations.json` (see the `npm run migrate` / `npm run migrate:local` entries in `package.json`).

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg> Project structure

```
src/
  core/            shared contracts, entities, domain events, sync run service
  config/          environment configuration
  common/          pagination and shared utilities
  modules/
    ai/            CVE analysis (DeepSeek) and DOCX reports
    assets/        asset inventory and lifecycle
    auth/          JWT authentication, users, permissions, asset scopes
    billing/       plans, subscriptions and entitlement enforcement
    signup/        self-serve onboarding
    workspaces/    tenant management and membership
    cvefeed/       CveFeed ingestion client
    cves/          vulnerability query API
    delivery/      outbox, webhooks, SMTP email, Telegram, signing
    exposure/      findings and risk scoring
    nvd/           NVD ingestion and sync
    tech-detection/ detection and CPE matching
    topology/      container / service / task hierarchy
public/            web UI (HTML, CSS, JS)
site/              master console (static, served separately)
docs/              architecture decision records and design notes
scripts/           migrations and maintenance scripts
```

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/></svg> Documentation

- [`GLOSSARY.md`](GLOSSARY.md) — domain vocabulary (finding, exposure, certainty, lifecycle).
- [`docs/adr/`](docs/adr) — architecture decision records.
- [`docs/tech-detection.md`](docs/tech-detection.md) — detection and matching.
- [`docs/webhooks.md`](docs/webhooks.md) — webhook contract and event envelope.
- [`docs/observability.md`](docs/observability.md) — health and Prometheus endpoints.

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/></svg> Security

- Never commit `.env`, certificates or API keys — `.gitignore` already excludes them.
- Development credentials are local-only; production refuses to boot with published secrets.
- Sign-in is throttled per account and per client address.
- Report security issues privately to the maintainers.

## <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M8 21h8M6 7h12M6 7l-3 6a3.5 3.5 0 0 0 6 0zM18 7l3 6a3.5 3.5 0 0 1-6 0z"/></svg> License

No license has been specified — the project is currently private (`"private": true` in `package.json`). All rights reserved.

# CVEM

CVE storage and management system. CVEM ingests vulnerability data from NVD and CveFeed, detects technologies running on your assets, matches them against the vulnerability corpus, and turns the result into a prioritized list of findings with an exposure score.

> **Authorized use only.** The DAST module can send active requests to target applications. It is deny-by-default and only scans origins you explicitly allow.

## Features

- **Vulnerability ingestion** from NVD and CveFeed, with incremental sync, backfill, and a run ledger that survives restarts.
- **Asset inventory** for hosts, domains, URLs and applications, with criticality and an `active` / `suspended` lifecycle.
- **Technology detection** with Wappalyzer (static HTML and headless Chromium), producing versioned technology detections per asset.
- **CPE-based matching** of detected versions against vulnerable ranges, producing findings with `confirmed` or `possible` certainty.
- **Exposure scoring** that weights findings by severity, certainty, asset criticality, status, and age.
- **Attack surface hierarchy**: containers → services → tasks → assets, with diagrams.
- **DAST integration** with OWASP ZAP, gated by an origin allow-list, an active-scan flag, and encrypted auth vaults.
- **AI analysis** (optional) of CVEs via DeepSeek, including DOCX report export.
- **Outbound delivery** of findings to external systems through signed webhooks and a transactional outbox.
- **Web UI** served from `public/`, consuming the REST API under `/api`.

## Architecture

CVEM is a [NestJS](https://nestjs.com) application backed by PostgreSQL (TypeORM). The code is organized in layers with one-way dependencies:

| Layer | Modules | Responsibility |
| --- | --- | --- |
| L1 Ingestion | `nvd`, `cvefeed`, `cves` | CVE, CPE and reference records from external feeds |
| L2 Asset lifecycle | `assets`, `exposure`, `topology`, `diagrams`, `auth` | Assets, technologies, findings, scoring |
| L3 Detection / matching | `tech-detection`, `dast` | Reading URLs for technologies; scanning |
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
- Docker, optional, for PostgreSQL and ZAP

## Getting started

1. **Clone and install**

   ```bash
   git clone https://github.com/Alkaymary/CVE.git
   cd CVE
   npm install
   ```

2. **Start supporting services** (PostgreSQL and OWASP ZAP)

   ```bash
   docker compose up -d
   ```

   Skip this step if you run your own PostgreSQL and do not use DAST.

3. **Configure the environment**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set at least `DB_*`, and `ZAP_API_KEY` if you enable DAST. Leave optional keys empty to disable those features.

4. **Run**

   ```bash
   npm run start:dev    # development, runs src/main.ts with ts-node
   # or
   npm run build && npm start   # production, runs dist/main.js
   ```

5. Open <http://localhost:3000> (or the value of `PORT`).

The REST API is served under the `/api` prefix.

## Configuration

All settings are read from environment variables (see `.env.example`).

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` | `localhost`, `5432`, `cvem`, `cvem`, `cvem` | PostgreSQL connection |
| `DB_SYNC` | `true` | TypeORM schema synchronization. Disable in production and use migrations. |
| `NVD_API_KEY` | empty | NVD API key. Strongly recommended; raises the rate limit. |
| `NVD_DELAY_MS` | `6500` | Delay between NVD requests |
| `NVD_RESULTS_PER_PAGE` | `2000` | NVD page size |
| `WAPPALYZER_EXTENSION_PATH` | empty | Path to the Wappalyzer MV3 extension. Empty = discover the installed Chrome extension. |
| `CHROME_PATH` | empty | Custom Chromium binary. Empty = Playwright Chromium. |
| `TECH_DETECTION_TIMEOUT_MS` | `45000` | Per-page detection timeout |
| `TECH_DETECTION_SETTLE_MS` | `8000` | Wait for late-loading scripts |
| `ZAP_API_URL`, `ZAP_PROXY_URL`, `ZAP_API_KEY` | `127.0.0.1:8090` | OWASP ZAP connection |
| `DAST_ALLOWED_ORIGINS` | empty | Exact origins permitted for DAST. Deny-by-default. |
| `DAST_ALLOW_ALL_ASSETS` | `false` | Allow DAST on every asset. Do not enable casually. |
| `DAST_ACTIVE_ENABLED` | `false` | Permit active (intrusive) scanning |
| `DAST_SECRET_KEY` | empty | Key used to encrypt stored DAST auth vault secrets |
| `DEEPSEEK_API_KEY`, `DEEPSEEK_MODEL`, `DEEPSEEK_BASE_URL`, `DEEPSEEK_TIMEOUT_MS` | empty / defaults | AI analysis. Empty key disables the AI panel. |

## Scripts

| Command | Description |
| --- | --- |
| `npm run start:dev` | Run the app from source with ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled app |
| `npm run typecheck` | Type-check without emitting |
| `npm test` | Run unit tests (`*.spec.ts`) |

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
    auth/          JWT authentication and users
    cvefeed/       CveFeed ingestion client
    cves/          vulnerability query API
    dast/          OWASP ZAP integration and scan policy
    delivery/      outbox, webhooks, signing
    diagrams/      attack surface diagrams
    exposure/      findings, risk scoring
    nvd/           NVD ingestion client and sync
    tech-detection/ Wappalyzer detection and CPE matching
    topology/      container / service / task hierarchy
public/            web UI (HTML, CSS, JS, vendored libraries)
docs/              architecture decision records and design notes
scripts/           maintenance scripts
security-lab/      isolated lab environment for testing DAST
tools/             PowerShell helpers for starting and stopping the app
```

## Security

- DAST is deny-by-default. Targets must be listed in `DAST_ALLOWED_ORIGINS` (or `DAST_ALLOW_ALL_ASSETS` must be set explicitly). Active scanning requires `DAST_ACTIVE_ENABLED=true`.
- Auth vault secrets are encrypted with `DAST_SECRET_KEY`. Keep it out of version control.
- Never commit `.env`, certificates, or API keys. `.gitignore` already excludes `.env`, `certs/`, `node_modules/`, `dist/`, and log files.
- The default Docker credentials and ZAP API key are for local development only. Change them before exposing any service.
- Report security issues privately to the maintainers rather than opening a public issue.

## Contributing

1. Read [`GLOSSARY.md`](GLOSSARY.md) and the relevant ADRs before changing domain logic.
2. Keep changes within a layer, and respect the dependency direction described above.
3. Add or update `*.spec.ts` tests for behavioural changes, and run `npm run typecheck && npm test`.
4. For architectural decisions, add a new ADR under `docs/adr/`.

## License

No license has been specified. The project is currently private (`"private": true` in `package.json`). All rights reserved by the author until a license is added.

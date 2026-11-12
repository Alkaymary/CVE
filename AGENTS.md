# AGENTS.md

## Communication

- Always respond to the user in Arabic (العربية), including explanations, questions, and completion summaries.
- Keep code, commands, identifiers, API fields, file names, and quoted logs in their original language unless the user asks for a translation.
- Preserve the existing language of each documentation file unless the user requests otherwise.
- Be concise: report what changed and how it was verified, without repeating the whole implementation.

## Communication and Integration Standards

CVEM must support reliable, configurable, and high-performance communication with external systems. Treat every integration channel as a first-class product surface rather than a one-off adapter.

### Channel Architecture

- Support multiple channel families behind explicit contracts: REST APIs, webhooks, SMTP/email, scheduled synchronization, queues or event streams when introduced, and browser-facing API consumption.
- Keep channel-specific transport code at the integration boundary. Core domain services must depend on typed contracts and domain events, not HTTP clients, SMTP libraries, vendor SDKs, or controller details.
- Use capability-based adapters so each channel can declare supported operations, authentication modes, payload formats, delivery guarantees, and limitations.
- Keep inbound, outbound, request-response, event-driven, and scheduled flows distinct. Do not hide materially different delivery semantics behind one ambiguous method.
- Make provider selection and channel configuration explicit through typed configuration and dependency injection. Do not scatter environment-variable reads or provider conditionals through business logic.

### Configuration and Operability

- Every channel must have a complete configuration model: enabled state, endpoint or destination, credentials reference, timeout, retry policy, concurrency limit, rate limit, payload or protocol version, and observability settings where applicable.
- Validate configuration at startup and fail with actionable messages. Invalid optional integrations may be disabled only when the documented policy allows it; never silently fall back to an unsafe or partially configured provider.
- Support per-channel overrides without duplicating the domain workflow. Configuration precedence must be documented and deterministic.
- Never store secrets in source, logs, fixtures, screenshots, error messages, or persistent agent memory. Pass secret references through the existing configuration path.
- Expose health, readiness, last-success, last-failure, latency, retry, and backlog signals for operationally important channels without exposing payload secrets.

### Reliability and Delivery Semantics

- Define idempotency keys, correlation IDs, ordering requirements, timeout behavior, cancellation behavior, and failure classification for each channel.
- Use bounded retries with exponential backoff and jitter only for transient failures. Do not retry validation failures, authentication failures, policy denials, or other permanent failures.
- Preserve transactional boundaries: persist the domain change and its delivery intent reliably before asynchronous delivery; do not report success before the required durable state exists.
- Use the existing outbox, run-ledger, signed webhook, and delivery-history mechanisms where applicable. Do not create parallel delivery ledgers without an ADR.
- Prevent duplicate sends, retry storms, unbounded queues, and unbounded memory growth. Apply backpressure and bounded concurrency at the transport boundary.
- Treat partial success as a first-class result. Record per-channel outcomes and make recovery safe without repeating successful side effects.

### Performance and Security

- Measure channel latency, throughput, error rate, retry count, queue depth, payload size, and resource consumption before optimizing or claiming performance improvements.
- Reuse connections where safe, avoid unnecessary serialization and repeated database reads, and use batching or pagination when the protocol supports it.
- Set explicit limits for request size, response size, duration, concurrency, redirects, and remote dependency fan-out.
- Preserve authentication, authorization, origin validation, SSRF protection, signature verification, replay protection, and secret redaction at every integration boundary.
- Add contract tests for payloads and protocol behavior, failure-path tests for retries and timeouts, and integration tests for authorized real providers when available.

## Product-Grade Engineering

Build CVEM as a production system with strong behavior and domain integrity, not as a collection of AI-generated screens or shallow CRUD endpoints.

### Business Logic First

- Start each feature by identifying the domain actors, invariants, lifecycle transitions, permissions, side effects, failure modes, and audit requirements.
- Keep business rules in cohesive application or domain services. Controllers, route handlers, UI code, jobs, and provider adapters coordinate work but do not own core policy.
- Preserve the distinction between advisories, assets, findings, priority, severity, certainty, exposure, delivery status, and lifecycle state defined in `GLOSSARY.md`.
- Make state transitions explicit and reject invalid transitions. Do not infer state from presentation text, nullable fields, or incidental database ordering.
- Prefer deterministic behavior, explicit return types, typed error results, and structured logging with correlation context.
- Treat authorization as part of the use case, not as a final UI check. Enforce tenant, role, ownership, and lifecycle constraints on the server.

### Data and Failure Integrity

- Preserve idempotency, transaction boundaries, concurrency behavior, and recovery semantics when changing existing workflows.
- Never erase known data because a detector, matcher, provider, or remote integration failed or returned incomplete data.
- Make destructive operations explicit, authorized, auditable, and reversible where practical. Use soft lifecycle transitions when the domain requires retention.
- Design for restart, duplicate messages, delayed delivery, provider outages, malformed external data, cancellation, and partial database failure.
- Version externally visible contracts and migrations. Document breaking changes and significant architectural decisions in `docs/adr/`.

### Frontend as a Real Product Surface

- The frontend must provide strong information architecture, clear workflows, domain-aware validation, loading, empty, error, permission, stale-data, and recovery states.
- Keep the frontend API-driven and aligned with backend contracts. Do not bypass authorization or reproduce authoritative business rules only in browser JavaScript.
- Avoid generic AI-generated layouts, decorative complexity, placeholder copy, fake metrics, and interchangeable card grids. Every screen must have a clear primary task and hierarchy.
- Use real domain terminology, meaningful defaults, explainable status, progressive disclosure, and confirmation for consequential actions.
- Optimize for perceived and actual performance: minimize unnecessary requests, avoid layout shifts, defer non-critical work, and preserve responsive interaction under slow networks.

## Component and Responsive Design Standards

Components must be reliable building blocks with a coherent visual system, predictable behavior, and production-grade accessibility.

### Component Contracts

- Define each reusable component by purpose, anatomy, variants, size, content constraints, events, controlled and uncontrolled behavior, and failure behavior before duplicating it.
- Keep components composable and focused. Separate data fetching, domain orchestration, presentation, and interaction state when their lifecycles differ.
- Use shared tokens and primitives for color, typography, spacing, radius, elevation, motion, sizing, and states. Do not introduce arbitrary per-screen values.
- Define and test all required interaction states: default, hover, focus-visible, active, disabled, loading, error, and selected. Add empty, stale, permission-denied, and offline states when relevant.
- Make components resilient to long text, missing optional data, repeated content, slow responses, failed requests, and rapid repeated input.
- Use stable keys, deterministic rendering, cleanup of subscriptions and timers, and cancellation or stale-response protection for asynchronous work.

### Accessibility and Interaction

- Use semantic HTML and correct accessible names, descriptions, roles, relationships, and status announcements. Do not use color as the only signal.
- Every keyboard-operable control must have visible focus, logical tab order, keyboard parity, disabled behavior, and a clear escape or recovery path where applicable.
- Dialogs, menus, listboxes, comboboxes, tabs, tables, forms, and notifications must follow their established keyboard and screen-reader patterns.
- Validate user input at the boundary and provide field-level errors that explain what failed and how to correct it. Preserve user-entered values after recoverable errors.
- Respect reduced motion, zoom, high contrast, touch targets, and text scaling. Never rely on hover-only information.

### Responsive and Visual Quality

- Design mobile-first, then enhance with `min-width` breakpoints. Test narrow phones, tablets, standard desktop widths, and very wide screens.
- Prefer fluid layouts, resilient wrapping, and content-driven sizing over fixed dimensions that cause clipping or horizontal overflow.
- Keep primary actions reachable on small screens. Adapt navigation, tables, filters, dialogs, charts, and dense data without hiding essential meaning.
- Use a clear visual hierarchy with one leading action or message per view. Avoid equal-weight cards, excessive decoration, and inconsistent spacing.
- Verify responsive behavior with rendered screenshots and real interaction, not only source inspection or automated gates.

### Component Verification

- Add focused unit tests for state transitions and business-facing behavior, integration tests for API and persistence boundaries, and browser checks for critical workflows.
- Verify loading, error, retry, cancellation, permission, empty, and success paths, including rapid repeated actions and refresh/reload recovery.
- Run the repository's token, hardcoded-value, keyboard, responsiveness, overflow, states, and accessibility gates when applicable. Report actual results and skipped coverage honestly.

## Persistent Design and Fix Memory

`docs/agent-memory.md` is CVEM's durable project memory for recurring fixes, verified root causes, product decisions, and the active UI design contract. It complements, and does not replace, architecture ADRs.

- At the start of repository work, read `docs/agent-memory.md` and consult its related files before re-investigating previously recorded behavior.
- Before completing every bug fix, record the observed symptom, verified root cause, resolution, affected area/files, and the exact verification result. For a visual redesign, record the chosen information architecture, interaction model, responsive behavior, and token-based styling decisions.
- Append corrections or reversals as new entries; do not erase the history of a previous fix. Mark assumptions, incomplete verification, and external blockers explicitly.
- Keep the active design contract current when the user establishes or changes a product-wide preference. Carry it into future screens instead of rediscovering it.
- Never record credentials, tokens, personal data, or other secrets. When the smart-agent-memory service is available, save a compact project memory as a secondary index; this file remains the repository source of truth.
- Record significant architecture changes in `docs/adr/` as well. Do not use this memory log as a substitute for an ADR.

## Project overview

CVEM is a private CVE storage and vulnerability management system. It ingests vulnerability data, inventories assets, detects technologies, matches vulnerable versions, calculates exposure, and delivers findings to external systems.

Primary stack:

- Node.js 20 or later and strict TypeScript.
- NestJS 10, TypeORM, and PostgreSQL 16.
- Static HTML, CSS, and JavaScript in `public/`; there is no frontend build step.
- Playwright Chromium for browser-based technology detection.
- Nodemailer for SMTP email delivery.
- Optional DeepSeek integration for CVE analysis and DOCX reports.
- Node's built-in test runner through `ts-node`.
- Docker Compose for the application and PostgreSQL.

The REST API uses the global `/api` prefix. The same NestJS process serves the static UI from `public/`.

## Setup and commands

Requirements and configuration details are in `README.md` and `.env.example`.

```bash
npm install
npm run start:dev       # Run from source with ts-node
npm run typecheck       # Type-check without emitting
npm test                # Run unit and available integration tests
npm run build           # Compile src/ to dist/
npm start               # Run the compiled application
```

Docker deployment:

After every completed batch of project changes, rebuild and redeploy the affected Docker Compose services without waiting for another user request. For application or UI changes, run `docker compose up -d --build --wait --wait-timeout 120 app`, then verify container health and the HTTP response. Include other services only when their configuration changes. Preserve all volumes and data, and report deployment failures honestly.

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

Create `.env` from `.env.example` before local setup. Do not commit or expose its contents. The `start` and `start:dev` scripts use Windows `set` syntax; on Linux or macOS, export the documented TLS environment variables manually.

Do not use `docker compose down -v` unless the user explicitly intends to delete the PostgreSQL volume.

## Repository map

- `src/main.ts`: bootstrap, global API prefix, validation pipe, CORS, static assets, and shutdown hooks.
- `src/app.module.ts`: root NestJS module, TypeORM configuration, schedules, and feature-module order.
- `src/config/configuration.ts`: typed environment configuration and defaults.
- `src/common/`: shared pagination and version utilities.
- `src/core/entities/`: shared persistence model.
- `src/core/contracts/`: interfaces and DI tokens crossing architectural boundaries.
- `src/core/tenancy/`: department schemas, per-request data source and tenant-aware repositories per ADR-0016.
- `src/core/events/`: in-process domain events.
- `src/core/sync/`: synchronization run ledger and related behavior.
- `src/modules/nvd/`, `cvefeed/`, and `redhat/`: external vulnerability sources and synchronization.
- `src/modules/cves/`: vulnerability query API.
- `src/modules/assets/`: asset inventory, lifecycle, and matching orchestration.
- `src/modules/tech-detection/`: technology detection and CPE vulnerability matching.
- `src/modules/exposure/`: findings, priority, and exposure scoring.
- `src/modules/topology/` and `diagrams/`: attack-surface hierarchy and diagrams.
- `src/modules/delivery/`: signed webhooks, SMTP email subscriptions, transactional outbox, retries, and delivery history.
- `src/modules/auth/`: JWT authentication, users, permissions, asset scopes, and role guards.
- `src/modules/workspaces/`: workspace (tenant) administration, dedicated database provisioning, and membership.
- `src/modules/projects/`: department-scoped projects (owner, lifecycle, asset grouping) per ADR-0014.
- `src/modules/audit/`: append-only hash-chained audit trail, chain verification and evidence packs per ADR-0015.
- `src/modules/ai/`: optional DeepSeek analysis and DOCX reporting.
- `public/`: browser UI and vendored client libraries.
- `docs/adr/`: accepted architecture decision records.
- `GLOSSARY.md`: canonical domain vocabulary and lifecycle semantics.
- `scripts/`: maintenance and design-system validation scripts.
- `tokens/`, `components/`, `accessibility/`, `taste/`, and `workflows/`: UI and design-system references.
- `tools/`: PowerShell helpers for local application operations.

## Architecture and domain rules

1. Read `GLOSSARY.md` and the relevant ADRs before changing domain behavior.
2. Preserve the documented dependency direction:
   - L1 ingestion: `nvd`, `cvefeed`, and corpus access.
   - L2 asset lifecycle: `assets`, `exposure`, `topology`, `diagrams`, and `auth`.
   - L3 detection and matching: `tech-detection`.
   - L4 outbound integration: `delivery`.
   - Presentation: `public/`, which consumes the API rather than bypassing it.
3. L1 must not call L2 directly. After a positive corpus write commits, publish `corpus.changed`; subscribers handle re-matching.
4. L2 reaches L3 through `TECH_DETECTOR` and `TECH_MATCHER` in `src/core/contracts/`, not concrete implementation imports.
5. A failed detection must not erase known technologies. A failed or incomplete match must not prune existing findings.
6. Suspended assets and their findings are retained. Resume triggers re-matching; suspension is not deletion or closure.
7. Keep `DeliveryModule` last in `AppModule` unless an ADR supersedes the current event-registration ordering.
8. Use the established vocabulary: a CVE is an advisory, while a finding ties a vulnerability to an asset. Priority, severity, certainty, and exposure are distinct concepts.
9. Record significant architectural changes in a new ADR under `docs/adr/` rather than silently rewriting accepted decisions.

## Coding conventions

- Follow the existing module, controller, service, repository, entity, DTO, and colocated test structure.
- Use two-space indentation and existing TypeScript/NestJS patterns. Keep changes minimal and avoid unrelated refactors.
- Preserve strict typing. Avoid introducing `any`, non-null assertions, or broad catches merely to silence errors.
- Use NestJS dependency injection and the existing configuration path through `ConfigService` and `configuration.ts`.
- Validate external input with DTOs and `class-validator`. The global pipe already enables `whitelist` and `transform`.
- Do not add `/api` to individual controllers; it is applied globally.
- Shared domain entities belong in `src/core/entities/`; feature-owned persistence may remain beside its module, as in delivery.
- TypeORM uses `autoLoadEntities`. Schema synchronization is configuration-driven; do not enable it in production.
- Preserve idempotency, transaction boundaries, run-ledger semantics, and failure behavior when modifying ingestion, matching, or delivery.
- Do not add a framework, package, broker, or database abstraction when an existing project mechanism solves the problem.

## Tests and verification

- Tests are colocated `*.spec.ts` files using `node:test` and `node:assert/strict`.
- Add or update tests for behavioral changes, then run:

```bash
npm run typecheck && npm test
```

- Run `npm run build` when changing compilation, startup, module wiring, or deployment files.
- `*.integration.spec.ts` suites exercise real PostgreSQL behavior and skip when no configured database is reachable. Use a local disposable database: these suites create and drop dedicated test schemas in the configured database.
- Report skipped integration suites honestly. A skipped suite is not a pass.
- There are currently no `lint` or `format` scripts in `package.json`; do not claim they were run.
- For UI work, run the applicable gates in `scripts/`, render the page, inspect screenshots, and exercise the controls. A browser gate that reports `SKIPPED` has measured nothing.
- Never state a number you did not measure, including contrast ratios, accessibility scores, or percentages of passing checks.
- `scripts/accuracy_report.mjs` is the design kit's own self-test, not CVEM's general test suite. Do not substitute it for the application tests above.

## Security requirements

- Do not weaken SSRF protection, authentication, role guards, or webhook signing to make a test pass.
- Private, loopback, and link-local webhook addresses remain blocked unless the existing explicit escape hatch is intentionally configured.
- Never expose or commit `.env`, certificates, API keys, JWT secrets, database passwords, or private keys.
- Local fallback credentials are development-only. Do not present them as production-safe defaults.
- Keep sensitive values out of logs, test snapshots, screenshots, committed fixtures, and persistent agent memory.

## UI and design-system work

The design references and gate scripts included in this repository remain part of the project workflow.

- Zero emoji anywhere in UI, source, comments, documentation, or commit messages. Use SVG icons or words.
- Token by intent: destructive actions use destructive tokens, secondary actions remain neutral, and status is never conveyed by color alone.
- One theme, one source of truth: use the shared token layer rather than per-page palettes or arbitrary hardcoded values.
- Eight states on every interactive element: default, hover, focus, active, disabled, loading, error, and selected.
- One thing leads: establish a clear visual hierarchy instead of repeating equal-weight cards.
- Mobile is the base: build the phone layout first and enhance with `min-width` queries.
- Never ship a native `<select>` when the established design system prohibits it; use an accessible custom listbox or combobox with full keyboard parity.
- Never use a colored border on one side only for cards, alerts, toasts, or callouts.
- A partial output is a broken output: deliver complete requested files and screens without placeholders.
- Before creating or redesigning a screen, write a short taste preflight covering `Domain:`, audience and tone, mood, motion depth, layout family, and reference anchor.
- Use the relevant scripts for tokens, hardcoded values, emoji, keyboard behavior, responsiveness, overflow, states, and accessibility. Screenshot and interact with the result because gates alone do not establish visual quality.
- This instruction file has no enforcement hooks. The checks run only when the agent runs them, so their actual output must be reported honestly.

## Documentation and change discipline

- Preserve unrelated user changes and never revert work you did not create.
- Update `README.md`, `GLOSSARY.md`, ADRs, or this file when the corresponding commands, vocabulary, architecture, or project structure changes.
- Keep documentation consistent with the implementation; do not document planned behavior as though it already exists.
- Do not perform Git mutations such as commit, push, reset, or rebase unless the user explicitly requests them.

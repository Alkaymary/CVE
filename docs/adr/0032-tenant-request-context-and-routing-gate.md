# ADR-0032: Tenant request context and a routing gate

- **Date:** 2026-11-09
- **Status:** Accepted. Code is implemented; routing is **off by default** until data reconciliation is approved.
- **Amends:** ADR-0016 (how the department context reaches the data layer)
- **Scope:** `src/core/tenancy/`, `src/modules/auth/jwt-auth.guard.ts`, `src/config/configuration.ts`

## Context

ADR-0016 assigns each department a schema `ws_<id>` and says the request context selects it. The implementation bound the context with `AsyncLocalStorage.enterWith` inside `JwtAuthGuard`. `enterWith` writes to the ambient async context, so the binding reached the first request a fresh process served and not the requests after it. The rest fell back to the control tables (`public`), silently.

Three observed consequences:

1. Requests read and wrote `public` while `ws_<id>` schemas existed, and the first request after a restart could read an empty schema and return `404` for a record that existed (documented in `docs/agent-memory.md`, 2026-11-03).
2. Background jobs did not depend on the guard. `AssetMatchOnCorpusChange` and `AssetRedetectJob` call `runWithTenant` for each department, so they wrote findings and technologies into `ws_<id>` while the API read `public`.
3. The guard caught a failed schema open and continued on the control tables. For a migrated department that serves stale rows as if they were current.

Measured on 2026-11-09 against the running database (read-only queries):

| Department | `public` findings (`asset_vulns`) | `ws_<id>` findings | `public` only / `schema` only / shared ids |
|---|---|---|---|
| 1 | 11,739 | 6,544 | assets 1 / 0 / 406; findings 5,406 / 211 / 6,333 |
| 2 | 744 | 38 | findings 741 / 35 / 3 |
| 11 | 2,229 | 0 | assets 0 / 0 / 16; projects 2 / 0 / 0; agenda items 6 / 0 / 0 |

Technology rows show the same split in the other direction: `asset_techs` for department 11 has 124 rows in `public` and 125 in its schema, and 1,580 rows of department 1 share an `(asset_id, name)` pair with a different id on the other side. The two sides hold real data that neither copy contains completely.

## Decision

1. **The context lives in a request frame, not in the ambient context.** `TenantFrameMiddleware` opens an empty frame for every HTTP request before any guard runs (`openTenantFrame`). `JwtAuthGuard` fills the frame with `bindTenant`. Every later call reads it through `currentTenant()`. A frame belongs to one request, so a binding cannot be inherited by the next request or by a concurrent one.
2. **Background jobs keep `runWithTenant`,** which creates its own frame. Nothing changes for them except the gate below.
3. **One routing gate.** `TenantDataSourceManager.forWorkspace` returns `null` unless `TENANT_SCHEMA_ROUTING=true`. The guard, the two background jobs and the workspace service all call it, so they agree: either every department reads the schema, or every department reads the control tables. Callers already treat `null` as the legacy path.
4. **Fail closed.** If routing is on and a department's schema cannot be opened, the guard answers `503 Service Unavailable`. It does not fall back to the control tables.
5. **Routing is off by default** (`tenancy.schemaRouting`, env `TENANT_SCHEMA_ROUTING=false`). With it off, every request and job uses the control tables, which is what most requests did before, minus the first-request anomaly and minus the job writes into schemas.

## Why the gate stays closed

Turning routing on today would make department reads come from `ws_<id>`, which the measurements above show to be incomplete. Department 11 would appear to have no assets, projects or agenda items, and department 1 would lose about 5,000 findings from view. Turning it on is therefore a data decision, not a code switch. The reconciliation needs a rule for each conflict (same asset and CVE with different ids, the same technology stored twice, rows that exist on one side only) and a backup first. That work is tracked as open work below.

## Consequences

- Requests no longer depend on which request reached the process first.
- A department's data is never served from the wrong schema silently: either the schema is used or the request fails.
- Until the reconciliation is approved, the database keeps two diverging copies of tenant data. The gate keeps the application on one of them, the control tables, so users see one consistent picture while the copies stay separate.
- A new raw SQL statement that assumes `public` still bypasses the gate, as it did before.

## Verification

- `npm run typecheck` and `npm run build`: passed.
- `npm test`: 507 tests, 506 passed, 0 failed, 1 skipped (PostgreSQL integration suites, which skip without a reachable database).
- New unit tests: `tenant-context.spec.ts` (7: no binding outside a frame, bindings across awaits, no carry-over between requests, concurrent isolation, job nesting, job tenant, middleware frame), `tenant-data-source.manager.spec.ts` (2: gate off, no schema), `jwt-auth.guard.spec.ts` (3: binding, control path when routing returns null, fail-closed 503).
- Not verified: flag-on behaviour end to end, because it reads the department schema whose data is not yet reconciled. The unit tests cover the mechanism, not the data.

## Open work (blocks enabling routing)

1. Dry-run reconciliation report per department and per tenant table: `public`-only, schema-only and shared rows, plus key conflicts.
2. A written merge rule for findings (status precedence), technologies (latest detection per asset), and asset names (unique per department).
3. A backup of the database before any data write, restored once in a scratch database to prove it.
4. Enable `TENANT_SCHEMA_ROUTING=true` only after the report shows zero unresolved conflicts and the spot checks match.

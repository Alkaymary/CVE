# ADR-0016: Schema per department in one database

- **Date:** 2026-10-30
- **Status:** Accepted (implemented)
- **Amended by:** ADR-0032 (the context is bound per request frame, and routing is gated by `TENANT_SCHEMA_ROUTING`, off by default)
- **Supersedes:** ADR-0013 (database per workspace) and the data-plane decision in ADR-0015
- **Scope:** `src/core/tenancy/`, `src/modules/auth/jwt-auth.guard.ts`, tenant services, `scripts/migrate-tenant-schemas.sql`

## Context

ADR-0013 planned a database per department. Implementing it exposed a blocking
detail: findings (`asset_vulns`) join the global advisory corpus (`cves`) in the
same query, and a separate database breaks that join. The alternatives were
`postgres_fdw` per department (foreign servers, duplicated entity mappings) or
keeping the tenant data in another schema of the same database, where the join
stays native.

The operator chose the schema-per-department model.

## Decision

- Each department owns a PostgreSQL schema named `ws_<id>` inside the control
  database, recorded in `workspaces.schema_name`.
- Tenant tables are cloned from the legacy shape with
  `CREATE TABLE ... (LIKE public.<table> INCLUDING ALL)`, so defaults, indexes and
  the shared id sequences behave exactly as before.
- The corpus entities (`cves`, `cpes`, `references`) are pinned to `public`, so a
  department query joins its own findings to the shared corpus without copying it.
- `TenantDataSourceManager` keeps one `DataSource` per department, lazily
  created, capped at five connections, and evicted on shutdown or deletion.
- `TenantDb` and `InjectTenantRepository` resolve the active `DataSource` from an
  `AsyncLocalStorage` context set by `JwtAuthGuard`. Without a context they fall
  back to the control connection, which keeps tests, controllers and the
  migration path working.
- `AssetMatchOnCorpusChange` and `AssetRedetectJob` iterate departments and run
  inside each department's context; a background pass can no longer write to the
  wrong place.
- `WorkspacesService.overview` aggregates from the department schema when one
  exists.

## Rollout

`scripts/migrate-tenant-schemas.sql` creates the schemas, copies each department's
rows once, and sets `schema_name`. Until a department has `schema_name`, it keeps
reading `public`; the switch is therefore reversible per department and needs no
maintenance window.

The legacy `public` rows are deliberately retained as a read-only backup. Dropping
them is a separate step after a verified backup, and must also drop the
`cvem_ws_<id>` databases created by ADR-0013.

## Consequences

- Isolation is real at the storage level: a request can only reach the schema its
  membership selected, and a department without a schema is the only one that can
  read legacy rows.
- One database keeps a single connection pool, one backup and one point-in-time
  recovery. Per-department restore means restoring the schema (`pg_dump -n`).
- A department is no longer a hard infrastructure boundary against a platform
  operator with database credentials; that control remains break-glass plus the
  audit chain. Departments that require physical separation still need a
  dedicated cluster later.
- Schema-qualified SQL is mandatory: any raw query that assumes `public` breaks
  for a migrated department. `WorkspacesService.overview` and the migration tool
  are the only raw-SQL sites today.

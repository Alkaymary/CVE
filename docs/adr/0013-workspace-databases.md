# ADR-0013: Dedicated workspace databases (phase 1)

- **Date:** 2026-10-28
- **Status:** Accepted (phase 1)
- **Scope:** `src/modules/workspaces/`, `src/core/entities/workspace.entity.ts`, `public/app.js`, `scripts/migrate-workspace-databases.sql`.

## Context

Workspaces are logical tenants inside a single control database (ADR-0012). The
operator asked for a SaaS model where each workspace has its own database, with
a central dashboard that provisions and shows every workspace.

A shared service with database-per-workspace requires two concerns to be solved
separately:

1. **Provisioning** — create and bootstrap a PostgreSQL database per workspace.
2. **Data plane** — route tenant reads/writes to that database at request time.

## Decision (phase 1)

- `workspaces` gains `database_name`, `provision_status`
  (`pending`/`provisioning`/`ready`/`failed`), `provisioned_at` and
  `provision_error`.
- `WorkspaceProvisionerService` connects to the maintenance `postgres` database
  with the application credentials, creates `cvem_ws_<id>` when missing, then
  initializes it with a temporary TypeORM `DataSource` over `TENANT_ENTITIES`
  and `synchronize: true` to bootstrap the tenant schema. Provisioning is
  idempotent and guarded against concurrent runs.
- `POST /api/workspaces/:id/provision` (platform admin) runs provisioning and
  records the outcome. Deleting an empty workspace drops its `cvem_ws_*`
  database (the name pattern is validated before `DROP DATABASE`).
- `GET /api/workspaces/overview` aggregates users, assets, findings, open and
  critical findings, last activity, and provisioning state per workspace.
- The UI adds a **Platform overview** screen (admin navigation and Main tile):
  totals across workspaces, a per-workspace table, "Open workspace" (sets the
  active workspace) and "Provision database".

## Data plane (phase 2, not implemented here)

The control database still serves live tenant tables. Phase 2 introduces a
`TenantDataSourceManager` holding one initialized `DataSource` per ready
workspace, plus request-scoped repository providers so assets, exposure,
topology, diagrams and activity resolve from the workspace database. Until that
lands, a provisioned database is a prepared standby (schema bootstrapped, no
live rows), and the UI says so explicitly. Do not claim tenant data isolation
from phase 1 alone.

## Consequences

- Operators can see and provision a dedicated database per workspace from one
  dashboard without granting Docker privileges.
- Database creation needs the application role to have `CREATEDB`; the bundled
  Compose PostgreSQL user already does.
- Schema bootstrap uses `synchronize` only inside a freshly created tenant
  database. Production migrations for tenant databases remain a phase-2 task.

# ADR-0015: Department isolation, aggregate visibility and break-glass

- **Date:** 2026-10-30
- **Status:** Accepted (design); routing not yet implemented
- **Depends on:** ADR-0012 (workspaces), ADR-0013 (workspace databases), ADR-0014 (projects and membership)
- **Scope:** `src/modules/workspaces/`, `src/core/`, `src/modules/auth/`, `scripts/`, `docs/`

## Context

Departments are tenants of one platform. The operator chose:

1. one database per department on a shared PostgreSQL cluster for now;
2. no platform visibility into department rows, only aggregates, with a
   documented break-glass path.

These two choices decide what "isolation" may be claimed, and what an auditor is
entitled to see as evidence.

## Implementation status

- **Done:** append-only hash-chained audit trail, department lifecycle and
  break-glass, as described above.
- **Data plane:** implemented as one schema per department in the shared
  database — see **ADR-0016**, which supersedes the database-per-department part
  of this record.
- **Pending:** dropping the legacy `public` rows and the `cvem_ws_*` databases
  after a verified backup; per-department evidence export.

## Decision

### Planes

| Plane | Contents | Who writes |
|---|---|---|
| Control | users, memberships, departments, provisioning ledger, aggregate counters, audit anchors, platform settings | platform + auth services |
| Shared intelligence | CVE corpus, CPE, technology fingerprints, sync ledger | ingestion services only |
| Tenant | assets, technologies, findings, topology, canvas, diagrams, projects, delivery channels, audit log | department services through the tenant DataSource |

A request resolves exactly one tenant context. Cross-tenant joins are forbidden;
anything the platform needs is published by the tenant as an event and stored as
an aggregate row in the control plane.

### Routing

- `TenantDataSourceManager` holds one `DataSource` per provisioned department,
  created lazily, bounded by a total connection budget and an idle eviction
  policy. It never uses the control DataSource.
- `TenantContext` is an `AsyncLocalStorage` value set by `JwtAuthGuard` from the
  resolved membership, never from an arbitrary request parameter. A route that
  has no tenant context and touches a tenant entity fails instead of silently
  reading the control database.
- Repositories for tenant entities resolve their `EntityManager` from the
  context at call time, so singleton services keep working without becoming
  request-scoped.
- Migrations are applied per department from a version table inside each tenant
  database; a department whose schema version is behind is marked `degraded` and
  refused for writes instead of being served with the wrong shape.

### Visibility

- Platform administrators read `workspace_overview` aggregates only: counts,
  open and critical findings, last activity, provisioning state, schema version,
  storage size. They cannot list assets, findings or audit rows of a department.
- Every aggregate row is derived from department events; it never embeds names,
  URLs, IP addresses or finding details.

### Break-glass

Access to department rows by a platform operator requires all of:

1. a written reason and a ticket reference;
2. approval by a second platform administrator or by the department manager;
3. a time box (default 60 minutes, maximum 8 hours) and a named target
   department;
4. an automatic audit record in the department's append-only log, including who
   read what and when, plus a notification to the department owner;
5. automatic revocation at expiry, and revocation on session end.

Break-glass grants read access only. It never grants writes, never bypasses
delivery signing, and is reported on the platform dashboard as an active
exception. A grant that cannot be written to the department audit log is denied.

### Department lifecycle

`requested → approved → provisioning → active → suspended → archived → destroyed`

- Approval requires an owner, a data classification, a retention period and a
  contact. Missing data blocks provisioning.
- `suspended` is read-only, not deletion: findings and assets are retained.
- `archived` is read-only for the retention window and exportable.
- `destroyed` requires a completed export and produces a deletion record in the
  control plane; the tenant database is dropped only after that record commits.

### Backup and recovery

- Control database: nightly full backup plus point-in-time recovery.
- Department database: nightly `pg_dump` per database plus cluster-level PITR.
- A restore drill for one department per quarter, recorded with its measured
  duration. Targets (RPO 24h, RTO 4h) are goals until a drill measures them; the
  repository must not report them as achieved before that.

### Performance rules

- Per-department connection cap, global cap, and a queue with per-department
  fairness for detection and matching. One department's bulk scan cannot starve
  another.
- The CVE corpus stays a single read-only copy; matching is batched per
  department and triggered by `corpus.changed` with debounce.
- Detection results are cached by URL and content hash; unchanged assets are not
  re-fetched.
- Dashboard reads come from aggregate rows, never from fan-out queries across
  department databases.

## Consequences

- Real isolation starts only when routing lands. The current standby databases
  (ADR-0013 phase 1) bootstrap an empty schema; they do not isolate live rows,
  and no document or UI may claim otherwise.
- Platform support becomes an approval workflow rather than an implicit
  superpower, which is the control an auditor will ask for first.
- Per-department migrations and connection budgeting add operational work that
  must be automated before the third department is onboarded, not after.
- Aggregate-only visibility means incident response sometimes needs break-glass;
  the workflow must therefore be fast enough to be used rather than bypassed.

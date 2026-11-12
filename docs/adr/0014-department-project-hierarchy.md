# ADR-0014: Departments, projects and multi-department membership

- **Date:** 2026-10-30
- **Status:** Accepted
- **Supersedes:** the single-membership part of ADR-0012 (`users.workspace_id`)
- **Scope:** `src/modules/projects/`, `src/modules/auth/`, `src/core/entities/`, `scripts/migrate-projects.sql`, `public/`

## Context

The company runs several departments, each owning its own projects. The operator
wants one central platform where every department gets an isolated CVEM
environment with its own administration, staff and assets, while a platform
operator keeps a cross-department, aggregate view.

Two questions had to be answered before any code:

1. Is a project a real entity, or a label on an asset?
2. Can one employee belong to more than one department?

The operator chose an independent project entity and multi-department
membership.

## Decision

### Hierarchy

```
Platform
└── Department  (= existing `workspaces` row, one tenant, one database)
    ├── Membership (user + role + permissions + scope)
    ├── Project  (owner, members, lifecycle, reporting boundary)
    │   └── Asset → Service / Task → Finding → Exception
    └── Department policy (retention, integrations, SLA)
```

A department is the **isolation** boundary (ADR-0015). A project is the
**organisational** boundary: it groups assets for ownership, reporting,
permissions and SLA. A project never spans departments.

### Projects

- New `projects` table owned by the tenant data plane:
  `id`, `workspace_id`, `key` (short code, unique per department), `name`,
  `description`, `owner_user_id`, `status` (`active` | `archived`),
  `created_at`, `updated_at`.
- `assets.project_id` is nullable. Existing assets stay unassigned
  ("no project") until an operator assigns them; no data is invented during the
  migration.
- An asset and its project must share a department. Reassigning an asset between
  projects of the same department is allowed and recorded in asset activity.
- Archiving a project keeps its assets and findings readable but rejects new
  assets and new findings triage until it is reopened. Deleting a project with
  assets is refused; assets must be moved or the project archived.

### Membership

- New `memberships` table: `user_id`, `workspace_id`, `role`, `permissions`,
  `scope_all`, `is_active`, unique on (`user_id`, `workspace_id`).
- `users` keeps identity and platform role only (`users.role = 'admin'` means
  platform operator). Tenant roles, explicit permissions and scope live on the
  membership.
- Scope rows gain `workspace_id`, so a grant in one department never leaks into
  another. A user's effective scope is resolved for the active department only.
- `users.workspace_id` is retained during the transition as the account's home
  department and is backfilled into `memberships`; the mirrored columns are
  removed once every read path resolves membership first.

### Roles

| Role | Scope of authority |
|---|---|
| `platform` (`users.role = 'admin'`) | Provisions departments, sees aggregates only, break-glass with approval (ADR-0015) |
| `manager` (department admin) | Users, projects, assets and settings inside one department |
| `analyst` | Assets, topology, detection, findings triage inside granted projects |
| `viewer` | Read-only inside granted projects |
| `auditor` | Read-only plus evidence export; cannot change findings or accept risk |

A department manager can never grant more than it holds and can never create a
platform administrator. Role presets remain in `src/modules/auth/permissions.ts`;
`manager` and `auditor` are added there rather than in a second catalog.

## Implementation status

- **Done:** `projects` entity, API, asset assignment and the Projects screen;
  `memberships` table, backfill, request-time resolution (`JwtAuthGuard`),
  membership administration endpoints, per-membership scope endpoints
  (`/api/users/:id/memberships/:workspaceId/scopes`), the `manager` and
  `auditor` department roles, per-department evidence packs (JSON + CSV, with a
  department identity and a manifest digest), and the removal of the mirrored
  user columns.
- **Model:** `users.role` now means platform role only (`admin` | `member`).
  Role, permissions, scope and department live exclusively on `memberships`;
  the account view resolves them from the home membership.
- **Data plane:** one schema per department — see ADR-0016.

## Migration plan

1. `scripts/migrate-projects.sql` creates `projects` and `assets.project_id`.
   Additive; no behaviour changes for existing assets.
2. `scripts/migrate-memberships.sql` creates `memberships`, backfills one row per
   non-platform user from `users.workspace_id`, and adds `workspace_id` to the two
   scope tables. Reads switch to memberships in the same release; the mirrored
   user columns are dropped in the following one.
3. Tenant routing (ADR-0015) moves `projects`, `assets` and the rest of the
   tenant tables into `cvem_ws_<id>`.

## Consequences

- Department administration no longer requires a platform operator, which is the
  precondition for onboarding a department without sharing platform credentials.
- Project-level reporting and ownership exist as first-class concepts instead of
  being approximated with topology containers.
- The membership table removes the "one user, one department" limitation but
  makes every permission check depend on the active department. Code that reads
  `user.role` for tenant authority must read the resolved membership instead;
  the guard is the single place that resolves it.
- Until tenant routing lands, project rows and assets still share the control
  database. Isolation claims remain limited to what ADR-0015 states.

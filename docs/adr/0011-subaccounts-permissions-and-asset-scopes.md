# ADR-0011: Sub-accounts, fine-grained permissions, and asset scopes

- **Date:** 2026-10-28
- **Status:** Accepted
- **Scope:** `src/modules/auth/`, `src/modules/assets/`, `src/modules/exposure/`, `src/modules/topology/`, `src/modules/ai/`, `src/modules/delivery/`, `src/modules/{nvd,cvefeed,redhat,cves}/`, `public/app.js`, `scripts/migrate-user-scopes.sql`.

## Context

CVEM had three global roles (`admin`, `analyst`, `viewer`) enforced by a route
guard. Every non-admin account saw and could change every asset. Operators now
need multiple accounts, each with a precise capability set, and each limited to
a defined subset of the asset inventory. Accounts may also be organised as
parent accounts that create and govern sub-accounts.

## Decision

### Permission catalog

- `src/modules/auth/permissions.ts` owns the catalog (`PERMISSION_KEYS`), the
  human-readable descriptors, and the role presets.
- `admin` always receives the wildcard. Other accounts use their explicit
  `permissions` array; an empty array falls back to the role preset so accounts
  created before this change keep their previous capability set.
- Routes declare requirements with `@Permissions(...)`. `RolesGuard` checks them
  after `JwtAuthGuard`; `@Roles(...)` and the legacy GET/mutation rules remain
  for routes without a permission annotation.

### Sub-accounts

- `users.parent_user_id` points at the governing account. Top-level accounts
  have `null`.
- An account with `users:manage` sees and manages only its own sub-accounts. It
  cannot change roles, cannot create administrators, and can grant only the
  permissions and scope it already holds.
- Administrators manage every account and remain protected by the last-admin
  invariants.

### Asset scopes

- `users.scope_all` defaults to `true` for backward compatibility. A scoped
  account (`scope_all = false`) sees only the union of:
  - direct grants in `user_asset_scopes`,
  - every asset under a granted container (services, tasks and their assets),
  - every asset under a granted service (its assets and its tasks' assets),
  - every asset under a granted task.
- `UserScopeService` resolves that union once per request path. Asset list,
  asset detail, asset history, asset mutations, finding updates, exposure
  summary/findings, the topology tree, and AI asset scans all enforce it.
- A scoped account that creates an asset receives a direct grant for it so the
  new row does not disappear from its own view.
- Scope rows granted by a manager must be a subset of the manager's own scope.

## Consequences

- Existing accounts keep full visibility (`scope_all = true`); new sub-accounts
  are created scoped unless the administrator explicitly grants all assets.
- Delivery subscriptions remain account-level channels (gated by
  `integrations:view` / `integrations:manage`), not asset-scoped.
- The topology tree hides branches that contain no visible asset and no
  explicitly granted node; node names are still shared structure.
- When `DB_SYNC=false`, apply `scripts/migrate-user-scopes.sql` before deploying.

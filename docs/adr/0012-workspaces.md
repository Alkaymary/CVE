# ADR-0012: Workspaces (tenants)

- **Date:** 2026-10-28
- **Status:** Accepted
- **Scope:** `src/modules/workspaces/`, `src/modules/auth/`, `src/modules/assets/`, `src/modules/exposure/`, `src/modules/topology/`, `src/modules/diagrams/`, `src/modules/delivery/`, `public/`, `scripts/migrate-workspaces.sql`.

## Context

The previous access model (ADR-0011) scoped accounts to assets inside one shared
inventory. The operator instead needs separate workspaces: each workspace owns
its users, assets, topology, canvas and diagrams, while platform administration
stays central. Existing data must move into a default workspace without loss.

## Decision

### Workspace model

- `workspaces` stores the tenant. One row is flagged `is_default`; it is seeded
  from `DEFAULT_WORKSPACE_NAME` (falling back to `International Smart Card QI`)
  when the table is empty and receives all pre-existing data.
- `users.workspace_id` is the membership. `admin` accounts are platform-level
  (`workspace_id = null`) and may act across workspaces; every other account
  belongs to exactly one workspace.
- `assets`, `containers`, `services`, `tasks`, `diagrams`,
  `topology_canvas_items`, `topology_canvas_groups` and
  `topology_canvas_settings` carry `workspace_id`. Canvas settings became one
  row per workspace (primary key `workspace_id`).

### Request context

- `JwtAuthGuard` attaches the live user and, for a platform admin only, reads
  the `X-Workspace-Id` header into the request context. A member's workspace is
  always their own; the header cannot widen it.
- Services filter reads by the active workspace and reject writes whose target
  belongs to another workspace. Asset access combines the workspace boundary
  with the account's asset scope from ADR-0011.
- A platform admin without a selected workspace sees all workspaces for reads;
  mutations that need a container (creating an asset, canvas elements, topology
  nodes) require a selected workspace and return a clear 400 otherwise.
- Managers create sub-accounts in their own workspace only. Only a platform
  admin moves an account between workspaces.

### Global surfaces

- Vulnerability intelligence, synchronization runs, and integrations/delivery
  remain platform-level. `DeliveryController` is restricted to `admin` so a
  workspace member cannot read or change another tenant's channels.
- Public diagram share links remain addressable by `publicId`; listing,
  editing and statistics are workspace-filtered.

## Consequences

- Existing assets, topology, diagrams and non-admin accounts are assigned to
  the default workspace by `scripts/migrate-workspaces.sql`.
- Platform admins choose the active workspace from the top bar; members never
  see the switcher.
- Deleting a workspace is refused while it still has users or assets, and the
  default workspace cannot be deleted.
- The workspace switcher sends `X-Workspace-Id` on every API call, so a single
  page render is always scoped to the selected tenant.

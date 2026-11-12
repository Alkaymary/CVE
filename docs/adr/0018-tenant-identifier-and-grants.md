# ADR-0018 — Tenant identifier and time-boxed access grants

- **Status:** Accepted
- **Date:** 2026-10-31
- **Extends:** ADR-0014 (memberships), ADR-0015 (tenant isolation), ADR-0017 (department extensions)

## Context

The platform is offered as a service. Tenants are created by the platform operator only,
and every tenant must be identifiable so it can be shared, without opening self-service
registration. A tenant administrator also needs to let a person from another tenant in —
with the role, permission subset and deadline that administrator chooses — and that person
must be able to keep both tenants in one session and switch between them.

The membership model already carried a role, explicit permissions and asset scope per
department. What was missing was identity (a shareable name), expiry, and a way to hand
access out without the platform operator creating every account.

## Decision

**A workspace has a unique slug.** `workspaces.slug` is generated on creation: an ASCII
name becomes a clean slug (`acme`), anything else falls back to a random `ws-xxxxxxxx`,
and a collision appends a random suffix rather than a counter, so slugs cannot be
enumerated. The slug is public: it identifies the tenant, it does not authorize anything.

**A grant is the authorization.** `workspace_grants` stores one row per invitation:

- `code_hash` — SHA-256 of a 24-character random code. The plaintext exists only in the
  creation response. A database dump cannot be replayed as a credential.
- `role`, `permissions`, `scope_all` — exactly what the issuer chose. Permissions are
  filtered against `PERMISSION_KEYS`, so a grant cannot invent new capabilities.
- `expires_at` — required, in the future, at most 365 days.
- `used_at`, `used_by` — one code, one person, one use.
- `revoked_at` — the issuer can cancel a code, used or not. Revoking a redeemed
  grant also deactivates the membership it created, so the code dying actually ends
  that person's access to the department; the audit entry records `usedBy` and
  `membershipRevoked`.

**Redemption creates a membership with an expiry.** `POST /api/workspaces/join` takes
`{ slug, code }` from an authenticated account, validates the workspace is active and the
grant is neither used, revoked nor expired, then creates `memberships` with the grant's
role, permissions and `expires_at`. The same account keeps its existing memberships, so a
person can switch between tenants. Registering a new account with a code is explicitly not
supported: accounts stay operator-created.

**Expiry is enforced on read.** `MembershipsService` resolves only memberships that are
active and either permanent (`expires_at IS NULL`) or not yet expired. An expired
membership disappears from the session, the switcher and every guard, without a cleanup
job.

**Who may issue.** A platform administrator, or a `manager`/`owner` membership of that
exact workspace. The service compares the target workspace with the caller's membership;
the URL is never trusted on its own. Every grant mutation and every redemption is written
to the department audit chain (`grant.create`, `grant.revoke`, `grant.redeem`).

## Consequences

- Access is shareable without creating accounts, and revocable without deleting data.
- A user can hold several tenants at once; the API already accepted `X-Workspace-Id`, and
  the login response lists memberships with their expiry.
- Grants are single-use by design. A team that needs five guests gets five grants, each
  with its own role and deadline, which is also the audit trail.
- The slug is not a secret. Sharing it alone grants nothing.
- A used or revoked code cannot be re-issued; the issuer creates a new grant.

## Verification

- API walkthrough: grant created for workspace 1 (`analyst`, `assets:view` +
  `findings:view`, one day); a member of workspace 2 redeemed it and received a membership
  with those permissions and `expiresAt`; login then listed both tenants; the same code
  was rejected on a second redemption (400); the grant row records `used_by` and `used_at`.
- Unit tests: invalid role/past deadline rejected; redemption copies role, permissions and
  deadline and marks the grant used; expired and already-used codes rejected; a manager of
  another workspace cannot list grants.
- Membership tests: an expired membership is not resolved.

## Tenant administration

The department application's **Settings** page is the tenant administration surface:

- **Members** (`users:manage`) lists only the accounts that hold a membership of the
  acting department, and lets that department's administrator create users, set the role
  (`viewer`/`analyst`/`auditor`/`manager`), require 2FA, reset a password, edit asset
  scope and suspend or reactivate the account. Deleting an account and promoting to
  platform `admin` stay platform-only.
- **Message templates** (`settings:manage`) edits the wording this department sends:
  email subject and HTML on `workspace_smtp_settings`, and a MarkdownV2 Telegram body on
  `workspace_telegram_settings` applied to vulnerability advisories with escaped values.
  Relay credentials, bots and webhooks remain platform configuration.

The account chip in the top bar is the switcher: it lists every membership with role and
expiry, switches the acting department, carries the `slug` + code join form, links to
Settings and signs out.

`PATCH /api/workspaces/:id/message-template` is separate from
`/workspaces/:id/extensions/smtp` so a department administrator can reword its own
messages without reaching relay credentials. The department id is compared against a live
membership, and a write additionally requires that membership to be `manager` or to carry
`settings:manage`: the session's permissions belong to whichever department it acts in,
so they cannot be borrowed for another one. `settings:manage` is part of the manager
preset; a manager may appoint another manager inside its own department, never another
department's and never a platform administrator.

## Open work

Not built: a per-department email preview before saving, and delivery-history visibility
for a department administrator (deliveries remain a platform view).

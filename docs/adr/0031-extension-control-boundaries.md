# ADR-0031 — Extension control-plane vs department consume-plane

- **Status:** Accepted
- **Date:** 2026-11-08
- **Extends:** ADR-0017 (department extensions), ADR-0018 (grants), ADR-0029 (console realm)
- **Related:** `docs/product/portal-notifications.md`, `GLOSSARY.md`

## Context

ADR-0017 already scoped delivery channels and AI/SMTP overrides to a department and
exposed them under `/api/workspaces/:id/extensions` as control-plane configuration.
ADR-0018 gave department managers message-template wording, not channel secrets.

The product surfaces still drifted:

- `integrations:view` / `integrations:manage` existed in the permission catalog but no
  API enforced them; the department app `#/integrations` called `/api/delivery`
  (platform channels, `@Roles('admin')`) and offered manage actions to analysts.
- Operators shipping a raw platform need one clear boundary: who configures outbound
  capability, and who only consumes notifications.

## Decision

### 1. Two planes

| Plane | Surface | Who | Owns |
| --- | --- | --- | --- |
| **Control-plane** | Master console (`site/`), `/api/workspaces/:id/extensions` | Console JWT + `admin` | Extension policy, AI override, SMTP transports, Telegram bots, department channels, tests, secret rotation |
| **Consume-plane** | Department app (`public/`) | Membership + `settings:*` | Message templates wording; receiving delivered notifications. No channel CRUD, no bot/SMTP/AI secrets |
| **Platform delivery** | `/api/delivery` | Application `admin` only | Platform channels (`workspace_id` null) that receive corpus and operational events |

### 2. Vocabulary

- **Extension** — control-plane configuration for one department (policy, transports,
  channels, AI override). Not a department-app “Integrations” feature.
- **Platform integration / platform channel** — subscription with `workspace_id` null,
  managed only through `/api/delivery`.
- **Department channel** — subscription with `workspace_id = X`, managed only through
  `/api/workspaces/:id/extensions`.

### 3. Permissions catalog truth

- `integrations:manage` means **console/platform administration of delivery channels**.
  It is not a grant a department membership may use to mutate `/api/delivery` or
  extensions. Enforcement for channel mutation remains `@Roles('admin')` (and
  `@ConsoleAccess()` on extensions). The key stays in the catalog so admin presets and
  future console RBAC can name it; it must not be implied as department self-service.
- `integrations:view` means **read awareness of outbound notification posture** in the
  department app (status / explanation / link to templates). It does not authorize
  listing or mutating platform `/api/delivery` subscriptions.

### 4. Extension policy

Each department has a control-plane **extension policy** (`workspace_extension_policy`):
booleans for webhook, email, Telegram and AI. Disabling a capability refuses new
creates/enables for that capability and skips enqueue to existing channels of that
type; it does not delete channels or secrets. A missing row means all capabilities
allowed (open by default for an already-provisioned department).

### 5. Department app Integrations surface

`#/integrations` in the department application is a consume-plane notice: channels are
configured in the master console; the manager edits wording under Settings (message
template). It must not POST/PATCH/DELETE `/api/delivery/*`.

## Consequences

- Shipping the raw platform does not require department self-service for webhooks,
  bots or AI keys.
- Closing the catalog/UI/API mismatch removes the risk of a department operator
  creating a platform channel that receives every tenant’s events.
- A later ADR may open scoped self-service; until then grants carrying
  `integrations:manage` do not unlock department channel APIs.
- Portal copy must say “console” and “department application”, not an ambiguous
  “portal”, when describing who configures extensions.

## Amendment (2026-11-08) — department manager channels

Department managers with `integrations:manage` (or membership role `manager`) may
operate **department-scoped** webhook and Telegram channels (plus Telegram bots)
through `/api/workspaces/:id/channels`. Email on that surface is **test-only**:
list subscriptions and named SMTP relays, run delivery/server tests — create,
update, enable/disable and delete of email subscriptions and SMTP servers stay on
console `/extensions`. That surface:

- requires membership of the target department;
- never creates platform channels (`workspace_id` null);
- still respects extension policy flags and audit logging via `ExtensionsService`.

Platform `/api/delivery` remains admin-only. Console `/extensions` remains the full
control-plane (policy, AI/SMTP secrets, email/SMTP CRUD, health). Message wording
stays on `message-template` / settings. Built-in Xeander email and Telegram test
templates are used for integration tests so custom HTML cannot pollute the
identity check.

## Verification

- Console `/extensions` stays `@Roles('admin')`.
- `/workspaces/:id/channels` requires membership + `integrations:manage` for writes.
- Department app Integrations must call `/workspaces/:id/channels`, never
  `/api/delivery` mutations.
- Policy disable blocks create/enable and outbox enqueue for that capability without
  deleting rows.
- Manager role preset includes `integrations:manage`.

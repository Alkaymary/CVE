# ADR-0017 — Department-scoped extensions (AI and delivery channels)

- **Status:** Accepted
- **Date:** 2026-10-30
- **Supersedes:** nothing. Extends ADR-0015 (tenant isolation) and ADR-0016 (schema per department).

## Context

Delivery subscriptions and the AI configuration were introduced as platform-wide
concerns:

- `webhook_subscriptions`, `email_subscriptions` and `telegram_subscriptions` had no
  owning department, and `OutboxService.enqueue()` delivered every event to every
  active subscription.
- The DeepSeek key, model, base URL and timeout came from environment variables only.
  There was no write endpoint and no per-tenant override.

That model cannot serve a department console. A department page that offers a webhook
form while the resulting channel receives every other department's findings is
misleading, and an operator has no way to give one department its own key, model or
request budget.

Two existing constraints shaped the implementation:

1. `/api/ai` and `/api/delivery` are listed in `TENANT_DATA_PREFIXES` (ADR-0015), so a
   platform administrator may read them only with an approved break-glass grant. Using
   those routes for configuration would make settings unreadable in the normal case.
2. Configuration is not department data. It contains no assets, findings or evidence.

## Decision

**Channels carry a department.** `workspace_id` is added to the three subscription
tables, nullable, with a foreign key to `workspaces` and `ON DELETE CASCADE`.

- `workspace_id IS NULL` is a **platform channel**: it keeps receiving every event,
  including corpus and operational events that belong to no department.
- `workspace_id = X` is a **department channel**: it receives an event only when the
  event is raised inside department X's tenant context (`currentTenant()`).

The existing rows are left `NULL` by the migration. Nothing is silently re-routed or
deleted; an operator moves a channel deliberately.

**AI settings are a control table.** `workspace_ai_settings` has one row per department
and stores the encrypted API key, model, base URL, daily request limit, three feature
switches and a same-day request counter. A missing row means "inherit the platform".
A row with `enabled = false` also inherits: this lets an operator prepare a department
without changing its behaviour. Feature switches apply only while `enabled` is true.

**Configuration is control-plane.** The API lives under
`/api/workspaces/:workspaceId/extensions`, guarded by `@Roles('admin')`. It is not
under a tenant-data prefix, so it does not require break-glass: it exposes no
department rows. Reads of `/api/ai` and `/api/delivery` keep the original gate.

**Secrets are write-only.** The AI key and Telegram bot tokens are sealed with
AES-256-GCM under `ENCRYPTION_SECRET_KEY` (shared primitive in
`src/core/crypto/aes-gcm.ts`). No endpoint returns them; views expose `hasKey` only.
Webhook signing secrets keep their existing "returned once at creation" contract.

**SMTP is the one transport a department can replace.** `workspace_smtp_settings`
stores an optional relay per department: host, port, implicit TLS, username, encrypted
password and a From address. The worker passes the subscription's department to the
destination, which resolves the relay and caches one transporter per relay identity
(host, port, TLS, user, version) so a changed relay is a new connection rather than a
stale one. A missing or disabled row, or a row without host/From, falls back to the
platform relay from the environment.

**Telegram is two levels, not one.** `telegram_bots` carries `workspace_id` and holds
the credential: a token is verified against Telegram (`getMe`) before the row is
stored, and is sealed like every other secret. A subscription then references one bot
(`bot_id`) and owns its own chat IDs, event filter and active flag, so suspending one
group never affects another. `getToken()` takes the same scope as the caller, so a
department cannot send through another department's bot, and a bot cannot be deleted
while subscriptions still point at it.

**Severity is a per-subscription filter.** All three subscription tables carry a
`severities` array. `OutboxService.enqueue` drops a target when a filtered subscription
receives an event whose payload carries a severity outside that list. This is what makes
"one message per new CVE" usable: a subscription can ask for `critical` and `high` only
instead of every advisory. Events without a severity (assets, findings, sync, auth) are
never filtered by it, and an advisory whose severity is missing passes, because the
filter narrows a known set rather than hiding unknowns.

The SMTP host is not passed through the webhook URL policy. That is deliberate: an
internal relay (`10.x`, a company mail gateway) is the normal case, and this is an
admin-only outbound SMTP connection, not a user-supplied HTTP fetch. The host is
validated as a bare hostname (no scheme, no path) and the password is never logged.

**Quota is enforced where the request is made.** Each DeepSeek call increments the
department counter and checks the limit in one conditional `UPDATE ... RETURNING`, so
two concurrent requests cannot both consume the last unit. A department without a row
is not counted.

**Every mutation is audited** in the department's chain with the actor and a
secret-free metadata object.

## Consequences

- A department channel no longer receives platform events (`corpus.changed`, sync
  lifecycle, logins). That is intended: those events have no department. Operators who
  need them keep a platform channel.
- Events raised outside a tenant context (corpus ingestion, scheduled sync) reach only
  platform channels. Resource events raised by the re-matching job are already inside
  `runWithTenant`, so department channels receive the findings they cause.
- Archived departments are read-only for extension configuration; suspended departments
  may still be configured so that activation is not blocked by setup work.
- A department email channel now sends through the department relay when one is enabled
  and through the platform relay otherwise. Webhooks are self-contained, and Telegram
  credentials live on the bot rather than on each subscription.
- Platform Telegram bots stay available to platform subscriptions. The department UI
  lists only bots owned by that department, and a subscription created there must
  reference one of them.
- Deleting a bot that subscriptions still use is refused; the operator moves or deletes
  the subscriptions first instead of leaving a channel that can never send.
- SMTP credentials are stored encrypted; rotating `ENCRYPTION_SECRET_KEY` makes stored
  passwords unreadable and requires re-entering them.
- The platform delivery page now lists only platform channels. Department channels are
  managed from the department they belong to.
- `workspace_ai_settings` is a control table in the public schema, not a tenant table.
  It must not be added to `tenant-tables.ts`.

## Verification

- `WorkspaceAiSettingsService` unit tests: inheritance, encrypted round-trip, refusal
  of plain-HTTP base URLs, quota exhaustion (429), reset, feature gating.
- `WorkspaceSmtpSettingsService` unit tests: platform inheritance, encrypted password,
  refusal to enable without host/From, port and address validation, reset.
- `EmailDestination` unit tests: a department channel uses that department's From
  address, and the relay password never appears in the message.
- `TelegramBotService` unit tests: scoped credential resolution, unverified refusal, and
  refusal to delete a bot that subscriptions still reference.
- `OutboxService` unit test: a department channel receives its own department's event
  and a sibling department's channel does not; a platform channel receives both.
- API walkthrough: create a department webhook, confirm department 2 cannot see or test
  it (404), confirm a loopback URL is rejected (400), delete it.
- Console: Playwright at 1440 and 390, AI save and reload, webhook create with a
  one-time secret, disable/enable/delete, no horizontal overflow, no page errors.

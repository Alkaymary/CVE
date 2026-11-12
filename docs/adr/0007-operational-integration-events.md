# 0007 — Operational integration events

- **Status:** Accepted (implemented)
- **Date:** 2026-10-24
- **Scope:** `src/core/{events,sync}/`, `src/modules/{auth,dast,delivery}/`, `public/app.js`

## Context

Subscribers need synchronization lifecycle, successful login, and user, scan and Vault creation notifications alongside the existing resource mutations. Advertising catalog names without transactional producers would falsely promise reliable delivery.

## Decision

Extend ADR-0006's durable bridge with operational event constants and explicit allowlisted payload builders in core. Synchronization claim, completion and stale reaping use the repository manager's transaction; conditional completion/reaping guards remain unchanged and only winning transitions emit. User creation, scan queueing and new Vault saves publish in their write transaction. Existing Vault updates do not emit creation.

Successful login signs a token, records `auth.login` in an outbox transaction, and only then returns the token. A persistence failure prevents returning it; HTTP/SMTP failure remains asynchronous and never blocks authentication. Failed authentication and initial administrator seeding are excluded.

The catalog and existing EVENT + OPERATION controls expose real actions, including `start`, `succeed`, `fail`, and `login`, rather than misclassifying these as CRUD. New account, scan and Vault entries expose only `create`. Reads still do not emit events.

## Consequences

- No tables, dependencies or schema migrations are added.
- Unfiltered subscriptions receive the new operational events; explicitly filtered subscriptions are unchanged.
- Payloads never expose passwords/hashes, tokens, sessions, Vault material/names/metadata, scan URLs/profiles, or raw sync errors/metadata.
- Scan creation indicates admission to the queue, not execution or success. Multi-asset submissions produce one event for each successfully queued asset.
- Failure to persist delivery intent rolls back the corresponding lifecycle write. Existing scan authorization and synchronization compare-and-set guarantees remain enforced.

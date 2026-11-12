# ADR-0028 - The audit trail records every action and event, not only writes

- Status: accepted
- Date: 2026-11-06
- Amends: ADR-0015 (the interceptor's "GET requests are not audited" rule)
- Related: ADR-0016, ADR-0018, `src/modules/audit/`

## Context

The trail written under ADR-0015 recorded mutating API calls only. Reads were deliberately
left out on the argument that break-glass grants already record privileged access, and
`/api/auth/*` was excluded entirely. That covered "what changed" but not the questions an
auditor actually asks of a vulnerability-management system: who looked at this asset, who
failed to sign in, when did the last ingest run, and which account performed the action.

The product asked for every action and every event, attributable to the account that
caused it, in the same append-only chain that evidence packs are already built from.

## Decision

1. **Record every API call.** The interceptor no longer skips `GET`/`HEAD`/`OPTIONS` or
   `/api/auth/*`. Reads go to the raw trace tier (decision 6); mutations become a chained
   entry with the actor, the department, a readable action (`assets.create`,
   `auth.login`), the target, the outcome and the client address. Calls that fail before
   the handler (rejected token, insufficient role, invalid body) unwind past the
   interceptor, so a global exception filter records those and delegates the response to
   Nest's own handler. Every request produces exactly one record.
2. **Attribute unauthenticated requests where possible.** A failed sign-in is recorded with
   the attempted username; a successful one with the account the response returned. The
   request body is still never stored, so a password or token cannot reach the trail.
3. **Mirror operational events.** `event.sync.*`, `event.auth.login`, `event.user.created`
   and `event.corpus.changed` are written by a listener on the global event bus. The
   durable-only events are subscribed durably; the write itself never throws, so an audit
   problem cannot roll back committed ingest work.
4. **Do not mirror per-row resource events.** `vulnerability.*`, `asset.*` and `finding.*`
   are emitted once per row, and re-matching emits one per finding. Recording them would
   serialize thousands of chained writes behind one advisory lock on every scan. Their
   cause is recorded (`event.corpus.changed`, `event.sync.*`) and every user-initiated
   mutation is recorded at the HTTP boundary.
5. **Typed columns, not a blob.** `audit_log` gained `occurred_at`, `category`,
   `severity`, `source`, `actor_type`, `on_behalf_of_user_id`, `request_id`,
   `session_id`, `parent_event_id`, `target_label`, `summary`, `changes` and
   `user_agent`, with indexes for the filters that matter. `metadata` keeps only the
   safe technical context. New rows hash as `hash_version = 3` over the typed shape;
   existing `hash_version = 2` rows keep their own canonical form and still verify.
   `scripts/migrate-audit-v2.sql` backfills the old rows without touching a hashed field.
6. **One record per request, two tiers.** `AuditContextMiddleware` opens an
   `AsyncLocalStorage` scope with one `request_id`. A read goes to `audit_trace` (monthly
   partitions, no per-row chain). A mutation whose service already wrote the canonical
   event writes only the trace row, so a request never produces a duplicate `http.*`
   entry. This is what makes "record everything" affordable.
7. **Per-workspace chains plus a global scope.** Each department keeps its own chain and
   evidence pack. A daily job writes one `audit.workspace.anchor` per chain into the
   platform chain, carrying the Merkle root, the last hash and the entry count of the
   closed day; an open day is refused. The global log is a read model over every chain
   (`scope=all`), never a second copy, and it requires the explicit `audit:global`
   permission. Every global view or export is itself recorded as
   `audit.global.view` / `audit.global.export` in the platform chain.
8. **Filter by what an operator asks.** Actor, category, severity, source, outcome,
   target, period and free text; `GET /api/audit/actors` supplies the actor picker and
   `GET /api/audit/global/verify` re-checks every anchor against the rows it summarises.

## Consequences

- The chain grows with mutations, not with reads: the trace tier absorbs page loads and
  scans. The per-department advisory lock still serializes chained appends, so writes are
  the part to watch under concurrent load.
- Evidence packs include the typed fields and, in the global scope, every department. The
  digest still covers the scope, the period and the ordered entry hashes.
- A department's history is verifiable on its own and from the global log through its
  anchors. The anchor only proves a closed period; an open day is intentionally refused.
- The exclusion in decision 4 is the one place coverage is deliberately incomplete. It is
  documented here rather than hidden: enabling it would need a batched, non-chained
  summary row per scan, which is a different design.
- Partition rotation and the 90-day hot / one-year security retention policy are not yet
  automated; only the default partition exists. That is the next slice, not a claim.

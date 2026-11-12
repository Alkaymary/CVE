# ADR-0034: Production hardening of the HTTP edge and sign-in

- **Date:** 2026-11-11
- **Status:** Accepted (implemented)
- **Scope:** `src/main.ts`, `src/config/validate-env.ts`, `src/config/configuration.ts`,
  `src/modules/auth/`, `src/modules/health/`, `src/modules/audit/audit-skip.ts`,
  `Dockerfile`, `docker-compose.yml`

## Context

CVEM was runnable but not defensible as a production service. Five gaps mattered
more than the rest because they are reachable by anyone who can reach the port:

1. `POST /api/auth/login` had no attempt limit. Only the two-factor step counted
   failures (`mfa_failed_attempts`), so a password could be guessed without bound.
2. `NODE_ENV=production` was accepted with `JWT_SECRET` empty, `ADMIN_PASS=admin123`
   and `ENCRYPTION_SECRET_KEY` empty. Each of those falls back to a constant that is
   published in this repository, so a deployment could serve traffic under a secret
   an attacker already knows.
3. There was no health endpoint. The image's `HEALTHCHECK` requested `/`, which is a
   static file: the container reported healthy while the database was down, and
   `site` starts on `condition: service_healthy`.
4. `app.enableCors()` without options answered every origin.
5. No security headers and no `trust proxy` setting, so behind a reverse proxy the
   address recorded in `auth_event`/`audit_event` was the proxy's.

## Decision

1. **Fail closed on configuration.** `ConfigModule` receives a `validate` hook
   (`validate-env.ts`). In production it collects *every* problem and throws once,
   naming the variable and the fix, and never echoing a value. It requires
   `JWT_SECRET`, `CONSOLE_JWT_SECRET` and `ENCRYPTION_SECRET_KEY` (each at least 32
   characters and not a known default), `ADMIN_PASS` (at least 12 characters, not the
   seeded default), and a console signing key different from the application signing
   key. Development and test environments are untouched.
   `TWO_FACTOR_ENCRYPTION_KEY` is deliberately *not* in that list: its requirement
   depends on stored data, so it is decided at bootstrap (see below).
2. **A data-aware gate for the two-factor key.** Before listening, the process counts
   accounts with an authenticator enrolled. With enrolments present and no configured
   key it refuses to start: generating a new key would make those secrets
   undecryptable, and an operator cannot guess the key that was in force when they
   enrolled. With no enrolments it starts and warns, because refusing would block a
   safe install for no benefit; the warning says to set a dedicated key before the
   first enrolment. A configured key that is short or is the historical development
   material starts with a warning instead of a refusal — compatibility outranks the
   preference here, and the warning asks for a rotation.
3. **Sign-in throttle.** `LoginThrottleService` counts failed password checks in two
   buckets: the account (`a:<realm>:<username>`, default 8 per 15 minutes) and the
   client address (`i:<ip>`, default 30 per 15 minutes). Exhausting either answers
   `429` with a `Retry-After` header through `LoginThrottleFilter`. Both scopes share
   one message so the response never confirms that a username exists. A successful
   sign-in clears the account bucket only, because clearing the address bucket on
   success would let an attacker with one valid account reset it between guesses.
   The map is bounded (`AUTH_LOGIN_MAX_ENTRIES`), and expired entries are evicted
   before the oldest ones are dropped.
3. **Health probes.** `GET /api/health` is liveness and touches nothing.
   `GET /api/health/ready` runs `SELECT 1` with a two-second ceiling and answers
   `503` with `{ checks: { database: 'down' } }` when it fails. The image
   `HEALTHCHECK` now calls the readiness probe. Both paths are excluded from the
   audit trail, because a 30-second probe would otherwise become the loudest event
   source in the database.
4. **Closed CORS.** The API answers no cross-origin request unless `CORS_ORIGINS`
   lists the origin. The browser UI and the master console are same-origin, so the
   default needs no grant.
5. **Edge headers and client address.** `X-Content-Type-Options`, `X-Frame-Options`,
   `Referrer-Policy` and `Permissions-Policy` are set for every response.
   `TRUST_PROXY` is `false` by default and accepts what Express accepts (boolean,
   hop count, address/CIDR list). A `Content-Security-Policy` is deliberately not
   shipped yet: the UI is one large page with inline handlers, so a policy requires
   its own audit rather than a permissive placeholder.

## Why the throttle was not a table yet — resolved 2026-11-12

The durable option was two columns on `users` (`login_failed_attempts`,
`login_locked_until`), mirroring the two-factor lock. It was deferred because
production runs with `DB_SYNC=false`, so a column added to the entity would not
exist until a migration ran. The migration runner (ADR-0035) and
`migrate-login-throttle.sql` removed that blocker: the account counter is now
durable and updated atomically, while the client-address counter remains
process-local by design.

## Consequences

- A deployment with development secrets now fails at boot with one actionable
  message instead of serving traffic under a published key.
- An operator must supply three signing/encryption secrets and one bootstrap password
  before the first production start. `.env.example` documents each one.
- A deployment that already enrolled authenticators must supply
  `TWO_FACTOR_ENCRYPTION_KEY` before upgrading; the boot error says so and explains
  which value keeps them working. Rotating it afterwards is a key-migration task, not
  a restart.
- The container becomes unhealthy — and `site` refuses to start — when the
  database is unreachable, which is the intended meaning of readiness.
- A cross-origin front-end would stop working until its origin is listed. Nothing
  in this repository relies on one.

## Verification

- `npm run typecheck`: passed.
- `validate-env.spec.ts` (11: 7 for the environment gate, 4 for the key decision),
  `login-throttle.service.spec.ts` (9), `health.controller.spec.ts` (3),
  `auth.service.spec.ts` (8): all pass.
- The full suite was executed file by file because this sandbox blocks the test
  runner's child-process spawn (`EPERM`): 71 files, 531 passed, 0 failed, 1 skipped.
- `node dist/main.js` with `NODE_ENV=production` and a placeholder `ADMIN_PASS` plus a
  short `JWT_SECRET` exits 1 and lists both problems in one message. With the
  configured environment it passes the gate and fails only at the database
  connection, since no database was running.
- Not verified at the time of the change: a live container restart under the new gate,
  because the Docker daemon was not running. Verified afterwards (2026-11-11) with the
  operator's daemon: the rebuilt stack is healthy, `/api/health/ready` answers 200 with
  `database: up`, the gate logged the historical-key warning instead of refusing, a
  stored two-factor secret decrypts with the configured key, and a ninth failed sign-in
  returns `429` with `Retry-After`.

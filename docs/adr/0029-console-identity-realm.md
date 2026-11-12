# ADR-0029 - The master console has its own identity realm

- Status: accepted
- Date: 2026-11-06
- Related: ADR-0012, ADR-0015, ADR-0028, `site/`, `src/modules/auth/`
- Amends: the console's stated behaviour of signing in "with a platform administrator's username and password"

## Context

The master console on port 4300 signed in through the application's `/api/auth/login` with an
account whose `users.role = 'admin'`. That meant:

- any application administrator could open the console;
- a console operator was an application account, visible in the department user list;
- both surfaces shared one token namespace, so "which app is this session for" had no answer.

The product asked for separate console accounts and a separate login, while keeping the console
able to administer departments, users and the audit trail.

## Decision

1. **A realm on the account row.** `users.realm` is `app` (default) or `console`, and usernames
   are unique per realm (`UNIQUE (realm, username)`). Existing rows become `app`; existing
   tokens carry no realm and are treated as `app`.
2. **A separate login and signing key.** `/api/console/auth/*` accepts only `realm = 'console'`
   accounts and signs with `CONSOLE_JWT_SECRET` (8h by default). Application login accepts only
   `realm = 'app'`. The token carries `realm`, so a console token cannot become an application
   session even if it reaches the application route.
3. **Realm routing in one guard.** `JwtAuthGuard` reads the (unverified) realm to pick the
   signing key, verifies with that key, reloads the account and requires its realm to match.
   Console tokens are accepted only on controllers marked `@ConsoleAccess()`:
   `workspaces`, `grants`, `message-template`, `extensions`, `users`, `audit`. Every other route
   rejects them. `@ConsoleOnly()` routes (`/api/console/*`) reject application tokens.
4. **Console accounts are managed in the console.** `GET/POST/PATCH /api/console/accounts`
   list, create, disable and reset passwords for `realm = 'console'` accounts. The last active
   console account cannot be disabled. Application administrators cannot reach these routes.
5. **Bootstrap once, never overwrite.** On boot, if no console account exists and
   `CONSOLE_ADMIN_USER` / `CONSOLE_ADMIN_PASS` are set, the first account is created. An existing
   account is never rewritten, so changing the environment cannot reset a live password.
6. **Real ids, honest attribution.** Console accounts stay in `users` so `grants.created_by`,
   `used_by` and `audit_log.actor_user_id` keep real, non-colliding ids. Console actions are
   recorded with `actor_type = 'console'`, and console sign-ins carry `realm: console` in the
   audit event.

## Consequences

- Console and application accounts are separate by construction: a console account cannot open
  an application session, an application administrator cannot open the console, and neither
  appears in the other's user list.
- Shared control-plane routes accept both tokens; the realm allowlist is the boundary. Adding a
  controller the console needs means adding `@ConsoleAccess()` deliberately.
- Deactivating a console account ends its session on the next request because the guard reloads
  the account every time; no token revocation list is needed.
- Console 2FA is supported by the shared MFA service but not enforced, because the console has
  no enrolment screen yet. Enrolment is the next slice if enforcement is required.
- The first console password lives in the deployment's `.env` only until it is changed from the
  console; it is never printed by the application.

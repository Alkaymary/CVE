# ADR-0035: A migration ledger and runner

- **Date:** 2026-11-11
- **Status:** Accepted (implemented)
- **Scope:** `scripts/migrations.json`, `scripts/migrate-*.sql`, `src/tools/`, `package.json`, `Dockerfile`, `README.md`

## Context

Production runs with `DB_SYNC=false`, so every schema change is a file in `scripts/`
applied by hand. The README listed twelve of them in a prescribed order and the
operator piped each one into `psql`. Nothing recorded what had run:

- a deployment could not answer "is this database current?";
- the order lived in prose and drifted from the folder (the folder now holds 39 files);
- a file edited after being applied was indistinguishable from one never applied;
- a forgotten file failed silently — the app simply read a column that did not exist.

The in-memory sign-in throttle is blocked on the same gap: its durable version needs
two columns, and adding them to the entity without a migration would break login on a
`DB_SYNC=false` deployment.

## Decision

1. **One ordered manifest.** `scripts/migrations.json` lists every file in apply
   order. The runner refuses to run when a `migrate-*.sql` file is not listed, when a
   listed file is missing, or when an entry repeats. Silent skipping is the failure
   mode this closes.
2. **A ledger in the database.** `schema_migrations (name, checksum, applied_at,
   duration_ms)` is created by the runner itself. `name` is the primary key, so two
   workers cannot both apply the same file.
3. **Checksums over normalised text.** CRLF and a byte-order mark are normalised
   before hashing, so a Windows and a Linux checkout of the same file agree. Editing
   an applied migration is refused: the ledger is a statement about history, and a
   migration that changes under it is not history.
4. **Each file is executed as its own batch, not wrapped in an outer transaction.**
   Several files already open `BEGIN`/`COMMIT`; wrapping them would either nest or
   commit the wrapper early. The rest are written to be re-runnable, and a file that
   fails is not recorded, so the operator re-runs the same command.
5. **`--baseline` for the first run against an existing database.** It records every
   listed file as applied without executing it, which is the truth for a schema that
   was built by hand. Without it, the first run would replay 39 files against a
   production database to prove what it already knows.
6. **The tool ships inside the application image.** The SQL travels with `dist/` and
   runs with the application's own connection settings:
   `docker compose exec -T app node dist/tools/migrate.js`. Running from the host is
   possible but needs the published port rather than the container's, which is exactly
   the confusion this avoids.

## Alternatives rejected

- **TypeORM migrations.** They would put schema history in TypeScript, but the
  existing history is 39 SQL files that the team already understands, and rewriting
  them as classes adds risk without adding capability.
- **Apply files alphabetically.** The README's own order for the audit scripts is not
  alphabetical, and dependencies (`projects` before `project_assets`, `workspaces`
  before `memberships`) are not alphabetical either.
- **A third-party runner (Flyway, node-pg-migrate).** A new runtime dependency and a
  new configuration surface for a loop that is a table, a checksum and a transaction.

## Consequences

- Deployments become: build, `--status`, `--dry-run`, apply. The state is queryable
  at any time instead of inferred from a README.
- Adding a migration now has two steps (write the file, add it to the manifest), and
  forgetting the second fails loudly.
- The runner does not create the base application schema. It extends an existing one;
  a fresh database still needs `DB_SYNC=true` once, or a restore.
- `--baseline` trusts the operator's claim that the schema is current. It is the one
  place where the ledger records something it did not observe, and the README says so.

## Verification

- `src/tools/migration-plan.spec.ts` (12): manifest order, skip applied, unlisted file,
  missing file, duplicate entry, checksum drift, deleted file, line-ending
  normalisation, statement change, baseline selection with and without a boundary.
- Live against the development database inside the app container:
  - `--status` before baseline: `applied 0  pending 40`.
  - `--baseline --through migrate-tenant-schemas.sql`: 39 recorded.
  - `--status`: `applied 39  pending 1`, the pending file being
    `migrate-login-throttle.sql`.
  - Apply: `applied migrate-login-throttle.sql (10 ms)`, and
    `information_schema.columns` shows `login_failed_attempts` (integer, default 0)
    and `login_locked_until` (timestamptz).
  - `--status` after: `applied 40  pending 0`.
  - Guard proven live: an unlisted `migrate-zz-temp.sql` placed in the container's
    `scripts/` made `--status` exit with
    `PROBLEM: ... is not listed in scripts/migrations.json` and run nothing. The file
    was removed afterwards.

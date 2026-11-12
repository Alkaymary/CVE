# ADR-0036: Tenant data reconciliation merge rules

- **Date:** 2026-11-12
- **Status:** Accepted (rules); the merge runs behind a dry-run and a scratch rehearsal
- **Scope:** `scripts/reconcile-tenants.mjs`, `scripts/merge-tenants.mjs`, `scripts/*.sql`
- **Precedes:** flipping `TENANT_SCHEMA_ROUTING=true` (ADR-0032)

## Why the stores diverged

`public` and each `ws_<id>` schema hold overlapping copies of a department's data.
The API wrote to `public` while two background jobs wrote findings and technologies
into the schemas, so the two sides disagree — on row counts and, for technologies,
even on the primary keys of the same row (see ADR-0032). The reconciliation report
reproduces it: department 1 has 6,178 findings only in `public` and 1,072 only in
`ws_1`, and 1,796 technologies only in `public` versus 1,718 only in `ws_1`, with
only 4 shared ids.

## Direction

The control tables are authoritative for the transition: they are what the API has
been serving. The merge copies the department's `public` rows into its schema and
reconciles conflicts toward the `public` value. **Nothing is deleted.** A row that
exists only in a schema stays there; it is not erased and not trusted as current.

## Rules per table

1. **Identity tables (assets, containers, services, tasks, diagrams, projects,
   people, and every table with an `id` and no natural-key ambiguity).** Match by
   `id`. Insert `public` rows whose id is missing from the schema; update rows whose
   id exists when the `public` copy is newer (`updated_at`). Schema-only rows are
   left untouched.
2. **Findings (`asset_vulns`).** Match by the natural key `(asset_id, cve_id)`, not
   by id, because the two stores assigned different ids to the same finding. Precedence
   on a conflict follows the finding lifecycle: `closed` wins over `mitigated` wins
   over `triaged` wins over `open`; within the same status, the newer `updated_at`
   wins. The winning row is kept with the schema's existing id where one exists.
3. **Technologies (`asset_techs`).** Match by `(asset_id, vendor, product)`. On a
   conflict keep the detection with a concrete version over one without, then the
   higher confidence, then the newer detection. The schema's existing id is kept.
4. **Asset activity, detection runs, observations, canvas items, agenda rows,
   assessments, report exports.** These are append-only. Match by id, insert what the
   schema lacks, do not rewrite existing rows.
5. **Child tables without an id of their own** (agenda link tables, assessment link
   tables, `project_assets`). Copy by parent natural key; duplicates are ignored
   (`ON CONFLICT DO NOTHING`).
6. **Asset names.** Already unique per department (`UNIQUE (workspace_id, name)`). A
   `public`-only asset that shares its name with a schema asset but a different id is
   matched by `(workspace_id, name)` before falling back to id, so a name is never
   duplicated inside one schema.

## Acceptance before the routing gate opens

1. The merge runs on a scratch copy of the database first; the reconciliation report
   must show **zero `pub-only`** for every department and every table after it.
2. Spot checks: a department's finding, technology and asset counts in the schema
   match the `public` counts for the same department within the reconciliation
   tolerance, and no natural key is duplicated inside the schema.
3. A fresh backup exists, and the backup is restored once into a scratch database to
   prove it.
4. Only then is `TENANT_SCHEMA_ROUTING=true` set, the application restarted, and the
   first request verified against the schema.

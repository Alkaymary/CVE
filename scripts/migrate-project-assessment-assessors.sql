-- Assessment team: who performs the engagement.
--
-- A set per assessment, like the asset scope and for the same reason: an
-- engagement is delivered by several people, and a single `assessor_user_id`
-- column would have to be migrated away the first time two people share it.
--
-- Tenant table: created in public (the canonical shape), cloned into every
-- `ws_<id>`, and listed in TENANT_TABLES / CHILD_TENANT_TABLES so a provisioned
-- department inherits it with the right backfill query.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_assessment_assessors (
  id serial PRIMARY KEY,
  assessment_id integer NOT NULL,
  user_id integer NOT NULL,
  CONSTRAINT project_assessment_assessors_uniq UNIQUE (assessment_id, user_id)
);
CREATE INDEX IF NOT EXISTS project_assessment_assessor_user_idx
  ON public.project_assessment_assessors (user_id);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_assessment_assessors (LIKE public.project_assessment_assessors INCLUDING ALL)',
      target_schema
    );
  END LOOP;
END $$;

COMMIT;

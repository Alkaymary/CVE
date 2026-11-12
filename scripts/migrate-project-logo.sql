-- Project logo (2026-11-02)
--
-- `projects` is a tenant table, so the column is added to the canonical public
-- shape and to every existing ws_<id> schema. New departments get it through
-- `CREATE TABLE ... (LIKE public.projects INCLUDING ALL)` in the provisioner.

BEGIN;

ALTER TABLE IF EXISTS public.projects ADD COLUMN IF NOT EXISTS logo_data_url text;

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format('ALTER TABLE IF EXISTS %I.projects ADD COLUMN IF NOT EXISTS logo_data_url text', target_schema);
  END LOOP;
END $$;

COMMIT;

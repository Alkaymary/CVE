-- Subdomains under an asset (2026-11-03)
--
-- `assets.parent_asset_id` links a host to the asset it was discovered under.
-- Nullable, so existing assets stay top-level; `assets` is a tenant table, so
-- the column is added to the canonical public shape and every ws_<id> schema.

BEGIN;

ALTER TABLE IF EXISTS public.assets ADD COLUMN IF NOT EXISTS parent_asset_id integer;
CREATE INDEX IF NOT EXISTS assets_parent_idx ON public.assets (parent_asset_id);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format('ALTER TABLE IF EXISTS %I.assets ADD COLUMN IF NOT EXISTS parent_asset_id integer', target_schema);
    EXECUTE format('CREATE INDEX IF NOT EXISTS assets_parent_idx ON %I.assets (parent_asset_id)', target_schema);
  END LOOP;
END $$;

COMMIT;

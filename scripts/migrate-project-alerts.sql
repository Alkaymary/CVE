-- Alerts sent to a project owner when new findings land on their assets.
--
-- Tenant table: created in public (the canonical shape), cloned into every
-- `ws_<id>`, and listed in TENANT_TABLES for new departments.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_alerts (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  project_id integer NOT NULL,
  owner_user_id integer,
  finding_count integer NOT NULL,
  asset_count integer NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  email_status varchar(20) NOT NULL DEFAULT 'skipped',
  email_detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_alert_workspace_idx
  ON public.project_alerts (workspace_id);
CREATE INDEX IF NOT EXISTS project_alert_project_time_idx
  ON public.project_alerts (project_id, created_at);
CREATE INDEX IF NOT EXISTS project_alert_owner_idx
  ON public.project_alerts (owner_user_id);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_alerts (LIKE public.project_alerts INCLUDING ALL)',
      target_schema
    );
  END LOOP;
END $$;

COMMIT;

-- Archive of issued reports.
--
-- The bound version of a document, kept as bytes with the metadata that
-- describes it and a SHA-256 of the content. A tenant table: created in public
-- (the canonical shape) and cloned into every `ws_<id>`, and listed in
-- TENANT_TABLES so a provisioned department inherits it.

BEGIN;

CREATE TABLE IF NOT EXISTS public.report_exports (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  project_id integer NOT NULL,
  document_id varchar(64) NOT NULL,
  kind varchar(30) NOT NULL,
  period varchar(10) NOT NULL,
  format varchar(10) NOT NULL,
  lang varchar(5) NOT NULL,
  title varchar(200) NOT NULL,
  filename varchar(200) NOT NULL,
  mime varchar(120) NOT NULL,
  size integer NOT NULL,
  sha256 varchar(64) NOT NULL,
  window_from timestamptz NOT NULL,
  window_to timestamptz NOT NULL,
  generated_by_user_id integer,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS report_export_workspace_idx
  ON public.report_exports (workspace_id);
CREATE INDEX IF NOT EXISTS report_export_project_time_idx
  ON public.report_exports (project_id, created_at);
CREATE INDEX IF NOT EXISTS report_export_document_idx
  ON public.report_exports (document_id);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.report_exports (LIKE public.report_exports INCLUDING ALL)',
      target_schema
    );
  END LOOP;
END $$;

COMMIT;

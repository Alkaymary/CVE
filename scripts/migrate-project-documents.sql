-- Project documents: the binder of files that belong to a project.
--
-- The bytes sit beside the metadata in the department schema, with a SHA-256 of
-- the content. Tenant table: created in public (the canonical shape), cloned
-- into every `ws_<id>`, and listed in TENANT_TABLES for new departments.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_documents (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  project_id integer NOT NULL,
  title varchar(200) NOT NULL,
  category varchar(30) NOT NULL DEFAULT 'other',
  notes text,
  filename varchar(200) NOT NULL,
  mime varchar(120) NOT NULL,
  kind varchar(20) NOT NULL,
  size integer NOT NULL,
  sha256 varchar(64) NOT NULL,
  data bytea NOT NULL,
  uploaded_by_user_id integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_document_workspace_idx
  ON public.project_documents (workspace_id);
CREATE INDEX IF NOT EXISTS project_document_project_time_idx
  ON public.project_documents (project_id, created_at);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_documents (LIKE public.project_documents INCLUDING ALL)',
      target_schema
    );
  END LOOP;
END $$;

COMMIT;

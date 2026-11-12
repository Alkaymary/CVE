-- Project folders (2026-11-02)
--
-- Named groups for the project rail. `project_folders` is a tenant table, and
-- `projects.folder_id` points at one folder of the same department. Deleting a
-- folder is handled in the service: projects fall back to "Ungrouped".

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_folders (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  name varchar(80) NOT NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS project_folders_workspace_name_uniq ON public.project_folders (workspace_id, name);
CREATE INDEX IF NOT EXISTS project_folders_workspace_idx ON public.project_folders (workspace_id);

ALTER TABLE IF EXISTS public.projects ADD COLUMN IF NOT EXISTS folder_id integer;
CREATE INDEX IF NOT EXISTS projects_folder_idx ON public.projects (folder_id);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I.project_folders (LIKE public.project_folders INCLUDING ALL)', target_schema);
    EXECUTE format('ALTER TABLE IF EXISTS %I.projects ADD COLUMN IF NOT EXISTS folder_id integer', target_schema);
    EXECUTE format('CREATE INDEX IF NOT EXISTS projects_folder_idx ON %I.projects (folder_id)', target_schema);
  END LOOP;
END $$;

COMMIT;

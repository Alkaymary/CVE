-- Projects inside a department (ADR-0014).
-- Safe to run more than once. Apply when DB_SYNC=false.

CREATE TABLE IF NOT EXISTS projects (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  key varchar(40) NOT NULL,
  name varchar(160) NOT NULL,
  description varchar(500),
  owner_user_id integer,
  status varchar(20) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS projects_workspace_key_uniq ON projects (workspace_id, key);
CREATE INDEX IF NOT EXISTS idx_projects_workspace_id ON projects (workspace_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects (status);

-- Nullable on purpose: existing assets stay "unassigned" instead of being
-- silently placed in a guessed project.
ALTER TABLE assets ADD COLUMN IF NOT EXISTS project_id integer;
CREATE INDEX IF NOT EXISTS idx_assets_project_id ON assets (project_id);

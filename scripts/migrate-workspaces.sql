-- Workspaces (tenants) for users, assets, topology and diagrams (ADR-0012).
-- Safe to run more than once. Apply when DB_SYNC=false.

CREATE TABLE IF NOT EXISTS workspaces (
  id serial PRIMARY KEY,
  name varchar(120) NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT workspaces_name_uniq UNIQUE (name)
);

INSERT INTO workspaces (name, is_default)
SELECT 'International Smart Card QI', true
WHERE NOT EXISTS (SELECT 1 FROM workspaces);

-- Backfill helper: the default workspace id (the only row when the table was empty).
DO $$
DECLARE default_id integer;
BEGIN
  SELECT id INTO default_id FROM workspaces WHERE is_default = true ORDER BY id LIMIT 1;
  IF default_id IS NULL THEN
    SELECT id INTO default_id FROM workspaces ORDER BY id LIMIT 1;
    UPDATE workspaces SET is_default = true WHERE id = default_id;
  END IF;

  ALTER TABLE users ADD COLUMN IF NOT EXISTS workspace_id integer;
  ALTER TABLE assets ADD COLUMN IF NOT EXISTS workspace_id integer;
  ALTER TABLE containers ADD COLUMN IF NOT EXISTS workspace_id integer;
  ALTER TABLE services ADD COLUMN IF NOT EXISTS workspace_id integer;
  ALTER TABLE tasks ADD COLUMN IF NOT EXISTS workspace_id integer;
  ALTER TABLE diagrams ADD COLUMN IF NOT EXISTS workspace_id integer;
  ALTER TABLE topology_canvas_items ADD COLUMN IF NOT EXISTS workspace_id integer;
  ALTER TABLE topology_canvas_groups ADD COLUMN IF NOT EXISTS workspace_id integer;

  UPDATE users SET workspace_id = default_id WHERE workspace_id IS NULL AND role <> 'admin';
  UPDATE assets SET workspace_id = default_id WHERE workspace_id IS NULL;
  UPDATE containers SET workspace_id = default_id WHERE workspace_id IS NULL;
  UPDATE services SET workspace_id = default_id WHERE workspace_id IS NULL;
  UPDATE tasks SET workspace_id = default_id WHERE workspace_id IS NULL;
  UPDATE diagrams SET workspace_id = default_id WHERE workspace_id IS NULL;
  UPDATE topology_canvas_items SET workspace_id = default_id WHERE workspace_id IS NULL;
  UPDATE topology_canvas_groups SET workspace_id = default_id WHERE workspace_id IS NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_users_workspace_id ON users (workspace_id);
CREATE INDEX IF NOT EXISTS idx_assets_workspace_id ON assets (workspace_id);
CREATE INDEX IF NOT EXISTS idx_containers_workspace_id ON containers (workspace_id);
CREATE INDEX IF NOT EXISTS idx_services_workspace_id ON services (workspace_id);
CREATE INDEX IF NOT EXISTS idx_tasks_workspace_id ON tasks (workspace_id);
CREATE INDEX IF NOT EXISTS idx_diagrams_workspace_id ON diagrams (workspace_id);
CREATE INDEX IF NOT EXISTS idx_topology_canvas_items_workspace_id ON topology_canvas_items (workspace_id);
CREATE INDEX IF NOT EXISTS idx_topology_canvas_groups_workspace_id ON topology_canvas_groups (workspace_id);

-- The canvas identity card becomes one row per workspace.
ALTER TABLE topology_canvas_settings ADD COLUMN IF NOT EXISTS workspace_id integer;
UPDATE topology_canvas_settings
  SET workspace_id = (SELECT id FROM workspaces WHERE is_default = true ORDER BY id LIMIT 1)
  WHERE workspace_id IS NULL;
ALTER TABLE topology_canvas_settings DROP CONSTRAINT IF EXISTS topology_canvas_settings_pkey;
ALTER TABLE topology_canvas_settings DROP COLUMN IF EXISTS id;
ALTER TABLE topology_canvas_settings ADD PRIMARY KEY (workspace_id);
CREATE INDEX IF NOT EXISTS idx_topology_canvas_settings_workspace_id ON topology_canvas_settings (workspace_id);

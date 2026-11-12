-- Department memberships (ADR-0014).
-- Safe to run more than once. Apply when DB_SYNC=false.

CREATE TABLE IF NOT EXISTS memberships (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workspace_id integer NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  role varchar(16) NOT NULL DEFAULT 'viewer',
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  scope_all boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS memberships_user_workspace_uniq ON memberships (user_id, workspace_id);
CREATE INDEX IF NOT EXISTS idx_memberships_user_id ON memberships (user_id);
CREATE INDEX IF NOT EXISTS idx_memberships_workspace_id ON memberships (workspace_id);

-- Every non-platform account becomes a member of its current department.
INSERT INTO memberships (user_id, workspace_id, role, permissions, scope_all, is_active)
SELECT id, workspace_id, role, permissions, scope_all, is_active
FROM users
WHERE workspace_id IS NOT NULL AND role <> 'admin'
ON CONFLICT (user_id, workspace_id) DO NOTHING;

-- Scope grants belong to one department.
ALTER TABLE user_asset_scopes ADD COLUMN IF NOT EXISTS workspace_id integer;
UPDATE user_asset_scopes s
SET workspace_id = u.workspace_id
FROM users u
WHERE u.id = s.user_id AND s.workspace_id IS NULL;

ALTER TABLE user_topology_scopes ADD COLUMN IF NOT EXISTS workspace_id integer;
UPDATE user_topology_scopes s
SET workspace_id = u.workspace_id
FROM users u
WHERE u.id = s.user_id AND s.workspace_id IS NULL;

-- The grant's identity is (account, department, target), not (account, target).
DROP INDEX IF EXISTS user_asset_scopes_user_asset_uniq;
DROP INDEX IF EXISTS user_topology_scopes_user_ref_uniq;

CREATE UNIQUE INDEX IF NOT EXISTS user_asset_scopes_user_workspace_asset_uniq
  ON user_asset_scopes (user_id, workspace_id, asset_id);
CREATE UNIQUE INDEX IF NOT EXISTS user_topology_scopes_user_workspace_ref_uniq
  ON user_topology_scopes (user_id, workspace_id, kind, ref_id);
CREATE INDEX IF NOT EXISTS idx_user_asset_scopes_workspace ON user_asset_scopes (workspace_id);
CREATE INDEX IF NOT EXISTS idx_user_topology_scopes_workspace ON user_topology_scopes (workspace_id);

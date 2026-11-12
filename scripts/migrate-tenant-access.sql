-- Tenant identity and time-boxed access grants (ADR-0018)
--
-- Every workspace gets a unique, shareable slug. Access is granted by a one-time code
-- that carries the role, the permissions and the expiry the tenant administrator chose.
-- A code is a bearer secret: only its SHA-256 hash is stored, and it is shown once.

BEGIN;

ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS slug varchar(64);
UPDATE workspaces SET slug = 'ws-' || id WHERE slug IS NULL OR slug = '';
ALTER TABLE workspaces ALTER COLUMN slug SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS workspaces_slug_uniq ON workspaces (slug);

ALTER TABLE memberships ADD COLUMN IF NOT EXISTS expires_at timestamptz;

CREATE TABLE IF NOT EXISTS workspace_grants (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  code_hash text NOT NULL UNIQUE,
  role varchar(16) NOT NULL DEFAULT 'viewer',
  permissions jsonb NOT NULL DEFAULT '[]'::jsonb,
  scope_all boolean NOT NULL DEFAULT true,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  used_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_by integer REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_workspace_grants_workspace
  ON workspace_grants (workspace_id, created_at DESC);

COMMIT;

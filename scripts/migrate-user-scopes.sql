-- Sub-accounts, fine-grained permissions, and asset scopes (ADR-0011).
-- Safe to run more than once. Apply when DB_SYNC=false.

ALTER TABLE users ADD COLUMN IF NOT EXISTS parent_user_id integer;
ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE users ADD COLUMN IF NOT EXISTS scope_all boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_users_parent_user_id ON users (parent_user_id);

CREATE TABLE IF NOT EXISTS user_asset_scopes (
  id serial PRIMARY KEY,
  user_id integer NOT NULL,
  asset_id integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_asset_scopes_user_asset_uniq UNIQUE (user_id, asset_id)
);

CREATE INDEX IF NOT EXISTS idx_user_asset_scopes_user_id ON user_asset_scopes (user_id);
CREATE INDEX IF NOT EXISTS idx_user_asset_scopes_asset_id ON user_asset_scopes (asset_id);

CREATE TABLE IF NOT EXISTS user_topology_scopes (
  id serial PRIMARY KEY,
  user_id integer NOT NULL,
  kind varchar(16) NOT NULL,
  ref_id integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_topology_scopes_user_ref_uniq UNIQUE (user_id, kind, ref_id),
  CONSTRAINT user_topology_scopes_kind_check CHECK (kind IN ('container', 'service', 'task'))
);

CREATE INDEX IF NOT EXISTS idx_user_topology_scopes_user_id ON user_topology_scopes (user_id);

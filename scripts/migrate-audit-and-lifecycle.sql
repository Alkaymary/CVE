-- Audit trail, break-glass grants and department lifecycle (ADR-0015).
-- Safe to run more than once. Apply when DB_SYNC=false.

ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS status varchar(16) NOT NULL DEFAULT 'active';
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS status_changed_at timestamptz;
CREATE INDEX IF NOT EXISTS idx_workspaces_status ON workspaces (status);

CREATE TABLE IF NOT EXISTS audit_log (
  id serial PRIMARY KEY,
  workspace_id integer,
  actor_user_id integer,
  actor_username varchar(32) NOT NULL DEFAULT '',
  action varchar(64) NOT NULL,
  target_type varchar(32),
  target_id varchar(64),
  outcome varchar(16) NOT NULL DEFAULT 'success',
  reason varchar(500),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address varchar(45),
  prev_hash varchar(64) NOT NULL DEFAULT '',
  hash varchar(64) NOT NULL,
  hash_version integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_log_workspace_id_idx ON audit_log (workspace_id, id);
CREATE INDEX IF NOT EXISTS audit_log_created_at_idx ON audit_log (created_at);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON audit_log (action);
CREATE UNIQUE INDEX IF NOT EXISTS audit_log_hash_uniq ON audit_log (hash);

-- Append-only: the application never updates or deletes an audit row, and the
-- database refuses it too, so history cannot be rewritten behind the API.
CREATE OR REPLACE FUNCTION audit_log_append_only() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_log is append-only (% rejected)', TG_OP;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_log_no_update ON audit_log;
CREATE TRIGGER audit_log_no_update BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION audit_log_append_only();
CREATE TABLE IF NOT EXISTS break_glass_grants (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  requester_user_id integer NOT NULL,
  approver_user_id integer,
  reason varchar(500) NOT NULL,
  ticket_ref varchar(80) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'pending',
  requested_minutes integer NOT NULL DEFAULT 60,
  requested_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  denied_at timestamptz
);

CREATE INDEX IF NOT EXISTS break_glass_workspace_status_idx ON break_glass_grants (workspace_id, status);

-- Entries written before stable-JSON hashing stay NULL: linked, but not
-- content-verifiable, and reported as legacy by /api/audit/verify.
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS hash_version integer;

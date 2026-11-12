-- Audit v2 (ADR-0028): typed, filterable trail + raw trace tier + daily anchors.
--
-- The append-only trigger blocks UPDATE, so this migration drops it for the
-- backfill and recreates it at the end. The backfill only fills the new columns;
-- it never touches a column that the v2 hash covers, so existing hashes and
-- evidence packs stay valid.
--
-- Safe to run twice.

BEGIN;

DROP TRIGGER IF EXISTS audit_log_no_update ON audit_log;

-- 1. Typed columns on the existing chain ------------------------------------

ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS occurred_at timestamptz;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS category varchar(16);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS severity varchar(16);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS source varchar(16);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS actor_type varchar(16);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS on_behalf_of_user_id int;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS request_id uuid;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS session_id varchar(64);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS parent_event_id bigint;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS target_label varchar(200);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS summary text;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS changes jsonb;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS user_agent varchar(300);

-- Existing rows keep their real time, not the migration time.
UPDATE audit_log SET occurred_at = created_at WHERE occurred_at IS NULL;

UPDATE audit_log SET category = COALESCE(metadata ->> 'category', CASE
    WHEN action LIKE 'event.auth%' OR action LIKE 'auth.%' OR action LIKE 'event.user%' THEN 'auth'
    WHEN action LIKE 'event.%' OR action LIKE 'corpus.%' OR action LIKE 'sync.%' THEN 'system'
    WHEN action LIKE 'grant.%' OR action LIKE 'access.%' OR action LIKE 'break-glass.%' THEN 'access'
    WHEN action IN ('http.get', 'http.head', 'http.options') THEN 'read'
    WHEN action LIKE 'http.%' THEN 'write'
    ELSE 'domain' END)
WHERE category IS NULL;

UPDATE audit_log SET severity = CASE
    WHEN action LIKE 'grant.%' OR action LIKE 'access.%' OR action LIKE 'break-glass.%' THEN 'critical'
    WHEN outcome IN ('failure', 'denied') THEN 'warning'
    ELSE 'info' END
WHERE severity IS NULL;

UPDATE audit_log SET source = CASE
    WHEN action LIKE 'event.sync%' OR action LIKE 'event.corpus%' OR action LIKE 'sync.%' THEN 'sync'
    WHEN action LIKE 'event.%' THEN 'system'
    ELSE 'api' END
WHERE source IS NULL;

UPDATE audit_log SET actor_type = CASE
    WHEN actor_user_id IS NULL AND actor_username = '' THEN 'system'
    WHEN actor_user_id IS NULL THEN 'anonymous'
    ELSE 'user' END
WHERE actor_type IS NULL;

UPDATE audit_log SET changes = '[]'::jsonb WHERE changes IS NULL;
UPDATE audit_log SET summary = NULL WHERE summary IS NULL;

ALTER TABLE audit_log ALTER COLUMN occurred_at SET DEFAULT now();
ALTER TABLE audit_log ALTER COLUMN occurred_at SET NOT NULL;
ALTER TABLE audit_log ALTER COLUMN category SET DEFAULT 'domain';
ALTER TABLE audit_log ALTER COLUMN category SET NOT NULL;
ALTER TABLE audit_log ALTER COLUMN severity SET DEFAULT 'info';
ALTER TABLE audit_log ALTER COLUMN severity SET NOT NULL;
ALTER TABLE audit_log ALTER COLUMN source SET DEFAULT 'api';
ALTER TABLE audit_log ALTER COLUMN source SET NOT NULL;
ALTER TABLE audit_log ALTER COLUMN actor_type SET DEFAULT 'user';
ALTER TABLE audit_log ALTER COLUMN actor_type SET NOT NULL;
ALTER TABLE audit_log ALTER COLUMN changes SET DEFAULT '[]'::jsonb;
ALTER TABLE audit_log ALTER COLUMN changes SET NOT NULL;

-- 2. Read-path indexes ------------------------------------------------------

CREATE INDEX IF NOT EXISTS audit_log_occurred_at_idx ON audit_log (occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_category_idx ON audit_log (category, occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_target_idx ON audit_log (target_type, target_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_request_idx ON audit_log (request_id);
CREATE INDEX IF NOT EXISTS audit_log_actor_idx ON audit_log (actor_user_id, id);

-- 3. Raw trace tier (reads and high-volume observations) --------------------

CREATE TABLE IF NOT EXISTS audit_trace (
  id bigserial,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  workspace_id int,
  request_id uuid NOT NULL,
  actor_user_id int,
  actor_username varchar(32),
  actor_type varchar(16) DEFAULT 'user',
  event_key varchar(64),
  category varchar(16),
  method varchar(8),
  path varchar(500),
  status int,
  duration_ms int,
  outcome varchar(16),
  metadata jsonb DEFAULT '{}'::jsonb,
  PRIMARY KEY (id, occurred_at)
) PARTITION BY RANGE (occurred_at);

CREATE TABLE IF NOT EXISTS audit_trace_default PARTITION OF audit_trace DEFAULT;

CREATE INDEX IF NOT EXISTS audit_trace_request_idx ON audit_trace (request_id);
CREATE INDEX IF NOT EXISTS audit_trace_workspace_idx ON audit_trace (workspace_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_trace_occurred_idx ON audit_trace (occurred_at DESC);

-- 4. Daily integrity anchors ------------------------------------------------

CREATE TABLE IF NOT EXISTS audit_anchor (
  id bigserial PRIMARY KEY,
  workspace_id int,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  entry_count int NOT NULL,
  root varchar(64) NOT NULL,
  last_hash varchar(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS audit_anchor_period_uidx
  ON audit_anchor (COALESCE(workspace_id, 0), period_start, period_end);

-- 5. Restore the append-only guard -----------------------------------------

DROP TRIGGER IF EXISTS audit_log_no_update ON audit_log;
CREATE TRIGGER audit_log_no_update BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION audit_log_append_only();

COMMIT;

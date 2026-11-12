-- Department-scoped extensions (AI settings and delivery channels).
--
-- Delivery subscriptions were introduced platform-wide: one webhook received every
-- event in the database. A department console cannot offer that model honestly, so
-- each channel row now carries the department that owns it.
--
--   workspace_id IS NULL  -> platform-wide channel (legacy behaviour, kept for
--                            corpus/operational events that belong to no department)
--   workspace_id = <id>   -> the channel receives only that department's events
--
-- Existing rows are deliberately left NULL: they keep receiving everything until an
-- operator moves them. Nothing is deleted or re-routed by this migration.
--
-- Run with: psql "$DATABASE_URL" -f scripts/migrate-workspace-extensions.sql

BEGIN;

ALTER TABLE webhook_subscriptions
  ADD COLUMN IF NOT EXISTS workspace_id integer REFERENCES workspaces(id) ON DELETE CASCADE;
ALTER TABLE email_subscriptions
  ADD COLUMN IF NOT EXISTS workspace_id integer REFERENCES workspaces(id) ON DELETE CASCADE;
ALTER TABLE telegram_subscriptions
  ADD COLUMN IF NOT EXISTS workspace_id integer REFERENCES workspaces(id) ON DELETE CASCADE;

ALTER TABLE telegram_bots
  ADD COLUMN IF NOT EXISTS workspace_id integer REFERENCES workspaces(id) ON DELETE CASCADE;

ALTER TABLE telegram_subscriptions
  ADD COLUMN IF NOT EXISTS chat_titles jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_telegram_bots_workspace
  ON telegram_bots (workspace_id);

CREATE INDEX IF NOT EXISTS idx_webhook_subscriptions_workspace
  ON webhook_subscriptions (workspace_id);
CREATE INDEX IF NOT EXISTS idx_email_subscriptions_workspace
  ON email_subscriptions (workspace_id);
CREATE INDEX IF NOT EXISTS idx_telegram_subscriptions_workspace
  ON telegram_subscriptions (workspace_id);

-- Per-department AI overrides. A missing row means "inherit the platform key",
-- which is why the table has no seeded rows.
CREATE TABLE IF NOT EXISTS workspace_ai_settings (
  workspace_id integer PRIMARY KEY REFERENCES workspaces(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  api_key_encrypted text,
  model text NOT NULL DEFAULT 'deepseek-chat',
  base_url text NOT NULL DEFAULT 'https://api.deepseek.com',
  daily_request_limit integer,
  allow_report boolean NOT NULL DEFAULT true,
  allow_verify boolean NOT NULL DEFAULT true,
  allow_poc boolean NOT NULL DEFAULT true,
  requests_today integer NOT NULL DEFAULT 0,
  counter_date date NOT NULL DEFAULT CURRENT_DATE,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text,
  CONSTRAINT workspace_ai_settings_daily_limit_check
    CHECK (daily_request_limit IS NULL OR daily_request_limit >= 0)
);

-- Optional per-department SMTP relay. A missing row means the platform relay from the
-- environment applies; a row is used only by that department's email channels.
CREATE TABLE IF NOT EXISTS workspace_smtp_settings (
  workspace_id integer PRIMARY KEY REFERENCES workspaces(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  host text,
  port integer NOT NULL DEFAULT 587,
  secure boolean NOT NULL DEFAULT false,
  username text,
  password_encrypted text,
  from_address text,
  subject_template text,
  html_template text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text,
  CONSTRAINT workspace_smtp_settings_port_check CHECK (port BETWEEN 1 AND 65535)
);

-- Existing deployments that created the table before the template editor.
ALTER TABLE workspace_smtp_settings
  ADD COLUMN IF NOT EXISTS subject_template text,
  ADD COLUMN IF NOT EXISTS html_template text;

-- Additional relays per department. The single row in workspace_smtp_settings stays the
-- default relay; these are extra servers an email subscription can choose by name.
CREATE TABLE IF NOT EXISTS workspace_smtp_servers (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  host text NOT NULL,
  port integer NOT NULL DEFAULT 587,
  secure boolean NOT NULL DEFAULT false,
  username text,
  password_encrypted text,
  from_address text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  verified_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT workspace_smtp_servers_port_check CHECK (port BETWEEN 1 AND 65535)
);

CREATE INDEX IF NOT EXISTS idx_workspace_smtp_servers_workspace
  ON workspace_smtp_servers (workspace_id);

ALTER TABLE email_subscriptions
  ADD COLUMN IF NOT EXISTS server_id integer REFERENCES workspace_smtp_servers(id) ON DELETE SET NULL;

-- Severity filter for advisory events (vulnerability.created / updated). Empty = every
-- severity. Other events carry no severity and are never filtered by this list.
ALTER TABLE webhook_subscriptions
  ADD COLUMN IF NOT EXISTS severities jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE email_subscriptions
  ADD COLUMN IF NOT EXISTS severities jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE telegram_subscriptions
  ADD COLUMN IF NOT EXISTS severities jsonb NOT NULL DEFAULT '[]'::jsonb;

COMMIT;

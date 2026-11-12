-- Workspace subscriptions: the billing core of the SaaS plan (P2).
-- Idempotent so a re-run (or a manual apply) is harmless.
CREATE TABLE IF NOT EXISTS workspace_subscriptions (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  plan_code varchar(32) NOT NULL,
  status varchar(16) NOT NULL DEFAULT 'active',
  provider varchar(32) NOT NULL DEFAULT 'manual',
  external_id varchar(128),
  period_start timestamptz,
  period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS workspace_subscriptions_workspace_id_key
  ON workspace_subscriptions (workspace_id);

CREATE INDEX IF NOT EXISTS workspace_subscriptions_plan_code_idx
  ON workspace_subscriptions (plan_code);

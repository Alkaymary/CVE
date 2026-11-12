-- Operator overrides for plan limits (P2 plan customization).
-- A JSONB document of partial overrides; an absent key keeps the catalog default
-- and an explicit null means unlimited.
CREATE TABLE IF NOT EXISTS plan_limits (
  plan_code varchar(32) PRIMARY KEY,
  limits jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

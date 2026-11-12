-- Plans move from a hard-coded catalog to the database so operators can create
-- custom plans. The three catalog plans are seeded once; limits live in JSONB so
-- a new limit dimension does not need a column per plan.
CREATE TABLE IF NOT EXISTS plans (
  code varchar(32) PRIMARY KEY,
  name varchar(60) NOT NULL,
  price_monthly integer NOT NULL DEFAULT 0,
  currency varchar(8) NOT NULL DEFAULT 'USD',
  custom boolean NOT NULL DEFAULT false,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  limits jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO plans (code, name, price_monthly, currency, custom, features, limits) VALUES
  ('free', 'Free', 0, 'USD', false,
   '["single-workspace","findings","audit"]'::jsonb,
   '{"maxWorkspaces":1,"maxAssets":100,"maxFindings":500,"maxMembers":3,"maxScans":200,"maxSmtpServers":1,"maxEmailSends":500}'::jsonb),
  ('pro', 'Pro', 49, 'USD', false,
   '["multi-workspace","webhooks","email-delivery","reports"]'::jsonb,
   '{"maxWorkspaces":5,"maxAssets":2500,"maxFindings":25000,"maxMembers":25,"maxScans":5000,"maxSmtpServers":5,"maxEmailSends":20000}'::jsonb),
  ('enterprise', 'Enterprise', 0, 'USD', true,
   '["sso","white-label","on-prem","sla"]'::jsonb,
   '{"maxWorkspaces":null,"maxAssets":null,"maxFindings":null,"maxMembers":null,"maxScans":null,"maxSmtpServers":null,"maxEmailSends":null}'::jsonb)
ON CONFLICT (code) DO NOTHING;

-- Limits are now part of the plan row; the short-lived override table is retired.
DROP TABLE IF EXISTS plan_limits;

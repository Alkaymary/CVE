-- Self-serve signup (P2 onboarding).
-- A pending request holds the hashed password and the hashed verification token;
-- the account and its workspace are only created when the token is redeemed.
ALTER TABLE users ADD COLUMN IF NOT EXISTS email varchar(254);

CREATE TABLE IF NOT EXISTS signup_requests (
  id serial PRIMARY KEY,
  username varchar(32) NOT NULL,
  email varchar(254) NOT NULL,
  password_hash varchar(220) NOT NULL,
  display_name varchar(100) NOT NULL DEFAULT '',
  workspace_name varchar(120) NOT NULL,
  token_hash varchar(64) NOT NULL,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS signup_requests_token_hash_key
  ON signup_requests (token_hash);

CREATE INDEX IF NOT EXISTS signup_requests_username_idx
  ON signup_requests (username);

-- One pending request per email, so repeated submissions cannot fan out.
CREATE UNIQUE INDEX IF NOT EXISTS signup_requests_email_pending_key
  ON signup_requests (email)
  WHERE consumed_at IS NULL;

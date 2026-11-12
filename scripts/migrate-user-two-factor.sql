ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "mfa_enabled" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "mfa_required" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "mfa_secret_encrypted" varchar(512),
  ADD COLUMN IF NOT EXISTS "mfa_pending_secret_encrypted" varchar(512),
  ADD COLUMN IF NOT EXISTS "mfa_recovery_code_hashes" jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "mfa_last_used_step" integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "mfa_failed_attempts" integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "mfa_locked_until" timestamptz;

-- Failed sign-in lockout for the durable throttle (ADR-0034, follow-up).
--
-- The in-memory counters protect a single process. These columns let the lock
-- survive a restart and be shared by every replica. Additive and safe to run
-- more than once; the service is switched over separately.

ALTER TABLE users ADD COLUMN IF NOT EXISTS login_failed_attempts integer NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS login_locked_until timestamptz;

CREATE INDEX IF NOT EXISTS users_login_locked_until_idx
  ON users (login_locked_until)
  WHERE login_locked_until IS NOT NULL;

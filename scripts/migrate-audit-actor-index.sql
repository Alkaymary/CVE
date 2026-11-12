-- Complete action audit (ADR-0027): actor filtering on the trail.
-- Safe to run twice.

CREATE INDEX IF NOT EXISTS audit_log_actor_idx
  ON audit_log (actor_user_id, id);

CREATE INDEX IF NOT EXISTS audit_log_action_idx
  ON audit_log (action);

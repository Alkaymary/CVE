-- Speeds the user and asset dossiers that read the raw trace tier.
CREATE INDEX IF NOT EXISTS audit_trace_actor_idx ON audit_trace (actor_user_id, occurred_at DESC);

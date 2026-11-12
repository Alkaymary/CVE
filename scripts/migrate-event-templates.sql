-- Per-event message templates (ADR-0018)
--
-- The department wording is chosen per event: vulnerability.created may read very
-- differently from auth.login. Each channel stores its own map keyed by event name;
-- anything without an override falls back to the category override, then the
-- department default, then the built-in wording.

BEGIN;

ALTER TABLE workspace_smtp_settings
  ADD COLUMN IF NOT EXISTS event_templates jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE workspace_telegram_settings
  ADD COLUMN IF NOT EXISTS event_templates jsonb NOT NULL DEFAULT '{}'::jsonb;

COMMIT;

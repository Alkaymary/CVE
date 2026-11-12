-- Per-category email templates (ADR-0018)
--
-- One department wording could not fit every kind of notification. Each event
-- category (vulnerability, asset, finding, corpus, sync, integration, auth, user)
-- may now carry its own subject and HTML; anything without an override falls back
-- to the department default, and then to the built-in wording.

BEGIN;

ALTER TABLE workspace_smtp_settings
  ADD COLUMN IF NOT EXISTS category_templates jsonb NOT NULL DEFAULT '{}'::jsonb;

COMMIT;

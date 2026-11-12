-- Department message templates (ADR-0018)
--
-- A department administrator may word its own notifications without touching the
-- platform's relays. Email wording already lives on workspace_smtp_settings; this
-- adds the Telegram body, one row per department. A missing row keeps the built-in
-- advisory rendering, so enabling this cannot break existing deliveries.

BEGIN;

CREATE TABLE IF NOT EXISTS workspace_telegram_settings (
  workspace_id integer PRIMARY KEY REFERENCES workspaces(id) ON DELETE CASCADE,
  text_template text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);

COMMIT;

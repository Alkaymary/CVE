-- Agenda conversation and history.
--
-- One item keeps a thread of messages with optional attachments, and a history
-- of what happened to it. Both are tenant tables: created in public (the
-- canonical shape), cloned into every `ws_<id>`, and listed in TENANT_TABLES /
-- CHILD_TENANT_TABLES so a new department inherits them.
--
-- Attachment bytes live in the department schema beside the message, so a
-- message and its files are written and removed together. The size ceiling is
-- enforced by the API (6 MB per file, 12 MB per message, 3 files), not here.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_agenda_messages (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  item_id integer NOT NULL,
  author_user_id integer,
  body text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_agenda_message_workspace_idx
  ON public.project_agenda_messages (workspace_id);
CREATE INDEX IF NOT EXISTS project_agenda_message_item_idx
  ON public.project_agenda_messages (item_id, created_at);

CREATE TABLE IF NOT EXISTS public.project_agenda_message_files (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  message_id integer NOT NULL,
  filename varchar(200) NOT NULL,
  mime varchar(100) NOT NULL,
  kind varchar(20) NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_agenda_message_file_workspace_idx
  ON public.project_agenda_message_files (workspace_id);
CREATE INDEX IF NOT EXISTS project_agenda_message_file_message_idx
  ON public.project_agenda_message_files (message_id);

CREATE TABLE IF NOT EXISTS public.project_agenda_events (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  item_id integer NOT NULL,
  actor_user_id integer,
  kind varchar(30) NOT NULL,
  changes jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_agenda_event_workspace_idx
  ON public.project_agenda_events (workspace_id);
CREATE INDEX IF NOT EXISTS project_agenda_event_item_idx
  ON public.project_agenda_events (item_id, created_at);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_agenda_messages (LIKE public.project_agenda_messages INCLUDING ALL)',
      target_schema
    );
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_agenda_message_files (LIKE public.project_agenda_message_files INCLUDING ALL)',
      target_schema
    );
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_agenda_events (LIKE public.project_agenda_events INCLUDING ALL)',
      target_schema
    );
  END LOOP;
END $$;

COMMIT;

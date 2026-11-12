-- Project agenda (ADR-0019, Phase 4)
--
-- One table for every kind of agenda entry (milestone, task, meeting, ...).
-- Kind, links and lifecycle stay in columns, so a milestone and a remediation
-- follow-up share one list and one overdue rule.
-- Tenant table: created in public (the canonical shape) and cloned into every
-- existing `ws_<id>` schema; also listed in TENANT_TABLES for new departments.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_agenda_items (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  project_id integer NOT NULL,
  kind varchar(30) NOT NULL DEFAULT 'task',
  title varchar(200) NOT NULL,
  description text,
  priority varchar(10) NOT NULL DEFAULT 'medium',
  status varchar(20) NOT NULL DEFAULT 'planned',
  assignee_user_id integer,
  due_at timestamptz,
  starts_at timestamptz,
  asset_id integer,
  cve_id varchar(40),
  created_by_user_id integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_agenda_workspace_idx ON public.project_agenda_items (workspace_id);
CREATE INDEX IF NOT EXISTS project_agenda_project_idx ON public.project_agenda_items (project_id);
CREATE INDEX IF NOT EXISTS project_agenda_project_due_idx ON public.project_agenda_items (project_id, due_at);
CREATE INDEX IF NOT EXISTS project_agenda_project_status_idx ON public.project_agenda_items (project_id, status);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_agenda_items (LIKE public.project_agenda_items INCLUDING ALL)',
      target_schema
    );
  END LOOP;
END $$;

COMMIT;

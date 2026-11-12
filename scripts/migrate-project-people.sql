-- Project owners and team (ADR-0019, Phase 1)
--
-- `people` is the department's contact registry; `project_owners` links a contact
-- to a project, `project_members` links a platform account with a project role.
-- All three are tenant tables: created in public (the canonical shape) and in every
-- existing `ws_<id>` schema, and added to TENANT_TABLES for future departments.

BEGIN;

CREATE TABLE IF NOT EXISTS public.people (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  full_name varchar(160) NOT NULL,
  personal_phone varchar(40),
  work_phone varchar(40),
  email varchar(320),
  job_title varchar(120),
  department varchar(120),
  owner_type varchar(20) NOT NULL DEFAULT 'business',
  responsibility text,
  contact_preference varchar(20) NOT NULL DEFAULT 'email',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS people_workspace_idx ON public.people (workspace_id);

CREATE TABLE IF NOT EXISTS public.project_owners (
  id serial PRIMARY KEY,
  project_id integer NOT NULL,
  person_id integer NOT NULL,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT project_owners_project_person_uniq UNIQUE (project_id, person_id)
);
CREATE INDEX IF NOT EXISTS project_owners_project_idx ON public.project_owners (project_id);
CREATE INDEX IF NOT EXISTS project_owners_person_idx ON public.project_owners (person_id);

CREATE TABLE IF NOT EXISTS public.project_members (
  id serial PRIMARY KEY,
  project_id integer NOT NULL,
  user_id integer NOT NULL,
  role varchar(16) NOT NULL DEFAULT 'viewer',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT project_members_project_user_uniq UNIQUE (project_id, user_id)
);
CREATE INDEX IF NOT EXISTS project_members_project_idx ON public.project_members (project_id);
CREATE INDEX IF NOT EXISTS project_members_user_idx ON public.project_members (user_id);

DO $$
DECLARE
  ws_row record;
  target_schema text;
  table_name text;
  tenant_tables text[] := ARRAY['people', 'project_owners', 'project_members'];
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    FOREACH table_name IN ARRAY tenant_tables LOOP
      EXECUTE format(
        'CREATE TABLE IF NOT EXISTS %I.%I (LIKE public.%I INCLUDING ALL)',
        target_schema, table_name, table_name
      );
    END LOOP;
  END LOOP;
END $$;

COMMIT;

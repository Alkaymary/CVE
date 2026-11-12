-- Project assessments (ADR-0019, Phase 4)
--
-- An engagement tests a scoped set of the project's assets. The row owns the
-- authorization and its window; findings stay in the exposure layer. Scope is a
-- join table so "which assets were ever tested" stays a plain query.
-- Tenant tables: created in public (the canonical shape) and cloned into every
-- existing `ws_<id>` schema; also listed in TENANT_TABLES for new departments.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_assessments (
  id serial PRIMARY KEY,
  workspace_id integer NOT NULL,
  project_id integer NOT NULL,
  name varchar(200) NOT NULL,
  kind varchar(30) NOT NULL DEFAULT 'penetration_test',
  status varchar(20) NOT NULL DEFAULT 'planned',
  authorization_ref varchar(120),
  authorized_by varchar(160),
  valid_from timestamptz,
  valid_to timestamptz,
  notes text,
  created_by_user_id integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS project_assessments_workspace_idx ON public.project_assessments (workspace_id);
CREATE INDEX IF NOT EXISTS project_assessments_project_idx ON public.project_assessments (project_id);
CREATE INDEX IF NOT EXISTS project_assessments_project_window_idx ON public.project_assessments (project_id, valid_from, valid_to);
CREATE INDEX IF NOT EXISTS project_assessments_project_status_idx ON public.project_assessments (project_id, status);

CREATE TABLE IF NOT EXISTS public.project_assessment_assets (
  id serial PRIMARY KEY,
  assessment_id integer NOT NULL,
  asset_id integer NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS project_assessment_assets_uniq ON public.project_assessment_assets (assessment_id, asset_id);
CREATE INDEX IF NOT EXISTS project_assessment_assets_assessment_idx ON public.project_assessment_assets (assessment_id);
CREATE INDEX IF NOT EXISTS project_assessment_assets_asset_idx ON public.project_assessment_assets (asset_id);

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_assessments (LIKE public.project_assessments INCLUDING ALL)',
      target_schema
    );
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_assessment_assets (LIKE public.project_assessment_assets INCLUDING ALL)',
      target_schema
    );
  END LOOP;
END $$;

COMMIT;

-- Asset objects (2026-11-09, ADR-0033)
--
-- Three new tenant tables:
--   project_assets            project-to-asset link, replacing the single
--                             `assets.project_id` column as the authority
--   asset_detection_runs      one append-only row per detection attempt
--   asset_tech_observations   the technologies each successful run saw
--
-- `assets.project_id` is kept as a transitional mirror: the code writes both,
-- and every current reader still uses the column until the backfill is verified.
--
-- The control schema and every `ws_<id>` department schema get the same shape.
-- Department tables keep their foreign keys inside their own schema so deleting
-- an asset cannot leave orphaned link or history rows behind.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_assets (
  id serial PRIMARY KEY,
  project_id integer NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  asset_id integer NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT project_assets_project_asset_uniq UNIQUE (project_id, asset_id)
);
CREATE INDEX IF NOT EXISTS project_assets_asset_idx ON public.project_assets (asset_id);

CREATE TABLE IF NOT EXISTS public.asset_detection_runs (
  id serial PRIMARY KEY,
  asset_id integer NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  status varchar(16) NOT NULL,
  detected_count integer NOT NULL DEFAULT 0,
  error_type varchar(60),
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
CREATE INDEX IF NOT EXISTS asset_detection_runs_asset_idx ON public.asset_detection_runs (asset_id, started_at DESC);

CREATE TABLE IF NOT EXISTS public.asset_tech_observations (
  id serial PRIMARY KEY,
  run_id integer NOT NULL REFERENCES public.asset_detection_runs(id) ON DELETE CASCADE,
  asset_id integer NOT NULL REFERENCES public.assets(id) ON DELETE CASCADE,
  name varchar(100) NOT NULL,
  vendor varchar(200) NOT NULL,
  product varchar(200) NOT NULL,
  version varchar(100),
  confidence varchar(20) NOT NULL,
  observed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS asset_tech_observations_run_idx ON public.asset_tech_observations (run_id);
CREATE INDEX IF NOT EXISTS asset_tech_observations_asset_idx ON public.asset_tech_observations (asset_id, observed_at DESC);

-- Seed the link table from the transitional column. The join on projects drops a
-- dangling project_id instead of failing the whole migration on it.
INSERT INTO public.project_assets (project_id, asset_id)
SELECT a.project_id, a.id
FROM public.assets a
JOIN public.projects p ON p.id = a.project_id
WHERE a.project_id IS NOT NULL
ON CONFLICT (project_id, asset_id) DO NOTHING;

DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;

    -- A workspace row can exist before its schema is provisioned (or after a
    -- partial restore). Skip it with a notice instead of failing the migration:
    -- the link table has nothing to point at without the department tables.
    IF to_regclass(format('%I.assets', target_schema)) IS NULL
       OR to_regclass(format('%I.projects', target_schema)) IS NULL THEN
      RAISE NOTICE 'Skipping %: department tables are not provisioned', target_schema;
      CONTINUE;
    END IF;

    EXECUTE format($ddl$
      CREATE TABLE IF NOT EXISTS %I.project_assets (
        id serial PRIMARY KEY,
        project_id integer NOT NULL REFERENCES %I.projects(id) ON DELETE CASCADE,
        asset_id integer NOT NULL REFERENCES %I.assets(id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT project_assets_project_asset_uniq UNIQUE (project_id, asset_id)
      )$ddl$, target_schema, target_schema, target_schema);
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS project_assets_asset_idx ON %I.project_assets (asset_id)',
      target_schema);

    EXECUTE format($ddl$
      CREATE TABLE IF NOT EXISTS %I.asset_detection_runs (
        id serial PRIMARY KEY,
        asset_id integer NOT NULL REFERENCES %I.assets(id) ON DELETE CASCADE,
        status varchar(16) NOT NULL,
        detected_count integer NOT NULL DEFAULT 0,
        error_type varchar(60),
        started_at timestamptz NOT NULL DEFAULT now(),
        finished_at timestamptz
      )$ddl$, target_schema, target_schema);
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS asset_detection_runs_asset_idx ON %I.asset_detection_runs (asset_id, started_at DESC)',
      target_schema);

    EXECUTE format($ddl$
      CREATE TABLE IF NOT EXISTS %I.asset_tech_observations (
        id serial PRIMARY KEY,
        run_id integer NOT NULL REFERENCES %I.asset_detection_runs(id) ON DELETE CASCADE,
        asset_id integer NOT NULL REFERENCES %I.assets(id) ON DELETE CASCADE,
        name varchar(100) NOT NULL,
        vendor varchar(200) NOT NULL,
        product varchar(200) NOT NULL,
        version varchar(100),
        confidence varchar(20) NOT NULL,
        observed_at timestamptz NOT NULL DEFAULT now()
      )$ddl$, target_schema, target_schema, target_schema);
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS asset_tech_observations_run_idx ON %I.asset_tech_observations (run_id)',
      target_schema);
    EXECUTE format(
      'CREATE INDEX IF NOT EXISTS asset_tech_observations_asset_idx ON %I.asset_tech_observations (asset_id, observed_at DESC)',
      target_schema);

    EXECUTE format($backfill$
      INSERT INTO %I.project_assets (project_id, asset_id)
      SELECT a.project_id, a.id
      FROM %I.assets a
      JOIN %I.projects p ON p.id = a.project_id
      WHERE a.project_id IS NOT NULL
      ON CONFLICT (project_id, asset_id) DO NOTHING
    $backfill$, target_schema, target_schema, target_schema);
  END LOOP;
END $$;

COMMIT;

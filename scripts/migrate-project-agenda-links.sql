-- Agenda item links: several assignees and several assets per item.
--
-- An item is shared work often enough that a single `assignee_user_id` and a
-- single `asset_id` were the wrong shape: both become sets in their own join
-- tables, with one row per pair. The legacy columns are backfilled and dropped
-- in the same transaction, so there is never a moment with two sources of truth.
--
-- Tenant tables: created in public (the canonical shape) and cloned into every
-- existing `ws_<id>` schema; also listed in TENANT_TABLES / CHILD_TENANT_TABLES
-- so a new department inherits them.

BEGIN;

CREATE TABLE IF NOT EXISTS public.project_agenda_item_assignees (
  id serial PRIMARY KEY,
  item_id integer NOT NULL,
  user_id integer NOT NULL,
  CONSTRAINT project_agenda_item_assignees_pair UNIQUE (item_id, user_id)
);
CREATE INDEX IF NOT EXISTS project_agenda_assignee_item_idx
  ON public.project_agenda_item_assignees (item_id);

CREATE TABLE IF NOT EXISTS public.project_agenda_item_assets (
  id serial PRIMARY KEY,
  item_id integer NOT NULL,
  asset_id integer NOT NULL,
  CONSTRAINT project_agenda_item_assets_pair UNIQUE (item_id, asset_id)
);
CREATE INDEX IF NOT EXISTS project_agenda_item_asset_item_idx
  ON public.project_agenda_item_assets (item_id);

-- Control schema: move the single links into the join tables, then drop them.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'project_agenda_items'
      AND column_name = 'assignee_user_id'
  ) THEN
    INSERT INTO public.project_agenda_item_assignees (item_id, user_id)
      SELECT id, assignee_user_id FROM public.project_agenda_items
      WHERE assignee_user_id IS NOT NULL
      ON CONFLICT DO NOTHING;
    ALTER TABLE public.project_agenda_items DROP COLUMN assignee_user_id;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'project_agenda_items'
      AND column_name = 'asset_id'
  ) THEN
    INSERT INTO public.project_agenda_item_assets (item_id, asset_id)
      SELECT id, asset_id FROM public.project_agenda_items
      WHERE asset_id IS NOT NULL
      ON CONFLICT DO NOTHING;
    ALTER TABLE public.project_agenda_items DROP COLUMN asset_id;
  END IF;
END $$;

-- Every department schema gets the same two tables and the same backfill.
DO $$
DECLARE
  ws_row record;
  target_schema text;
BEGIN
  FOR ws_row IN SELECT id FROM workspaces ORDER BY id LOOP
    target_schema := 'ws_' || ws_row.id;
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', target_schema);
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_agenda_item_assignees (LIKE public.project_agenda_item_assignees INCLUDING ALL)',
      target_schema
    );
    EXECUTE format(
      'CREATE TABLE IF NOT EXISTS %I.project_agenda_item_assets (LIKE public.project_agenda_item_assets INCLUDING ALL)',
      target_schema
    );

    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = target_schema AND table_name = 'project_agenda_items'
        AND column_name = 'assignee_user_id'
    ) THEN
      EXECUTE format(
        'INSERT INTO %I.project_agenda_item_assignees (item_id, user_id)
           SELECT id, assignee_user_id FROM %I.project_agenda_items
           WHERE assignee_user_id IS NOT NULL
           ON CONFLICT DO NOTHING',
        target_schema, target_schema
      );
      EXECUTE format('ALTER TABLE %I.project_agenda_items DROP COLUMN assignee_user_id', target_schema);
    END IF;

    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = target_schema AND table_name = 'project_agenda_items'
        AND column_name = 'asset_id'
    ) THEN
      EXECUTE format(
        'INSERT INTO %I.project_agenda_item_assets (item_id, asset_id)
           SELECT id, asset_id FROM %I.project_agenda_items
           WHERE asset_id IS NOT NULL
           ON CONFLICT DO NOTHING',
        target_schema, target_schema
      );
      EXECUTE format('ALTER TABLE %I.project_agenda_items DROP COLUMN asset_id', target_schema);
    END IF;
  END LOOP;
END $$;

COMMIT;

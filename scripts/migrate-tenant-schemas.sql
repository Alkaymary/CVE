-- Department schemas inside the shared database (ADR-0016).
--
-- Creates `ws_<id>` for every department, copies its rows out of the legacy
-- `public` tables once, and sets `workspaces.schema_name` so the request guard
-- starts routing there. Idempotent: the copy runs only when the schema is empty.
--
-- `public` keeps its rows as a read-only legacy copy; dropping them is a separate,
-- deliberate step after a verified backup.

DO $$
DECLARE
  ws_row record;
  target_schema text;
  table_name text;
  copied boolean;
  tenant_tables text[] := ARRAY[
    'projects', 'assets', 'containers', 'services', 'tasks', 'diagrams',
    'asset_techs', 'asset_vulns', 'asset_activity', 'diagram_views', 'topo_edges',
    'topology_canvas_items', 'topology_canvas_groups', 'topology_canvas_settings'
  ];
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

    EXECUTE format('SELECT EXISTS (SELECT 1 FROM %I.assets)', target_schema) INTO copied;
    IF NOT copied THEN
      EXECUTE format('INSERT INTO %I.projects SELECT * FROM public.projects WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.assets SELECT * FROM public.assets WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.containers SELECT * FROM public.containers WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.services SELECT * FROM public.services WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.tasks SELECT * FROM public.tasks WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.diagrams SELECT * FROM public.diagrams WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.topology_canvas_items SELECT * FROM public.topology_canvas_items WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.topology_canvas_groups SELECT * FROM public.topology_canvas_groups WHERE workspace_id = $1', target_schema) USING ws_row.id;
      EXECUTE format('INSERT INTO %I.topology_canvas_settings SELECT * FROM public.topology_canvas_settings WHERE workspace_id = $1', target_schema) USING ws_row.id;

      EXECUTE format(
        'INSERT INTO %I.asset_techs SELECT c.* FROM public.asset_techs c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
        target_schema
      ) USING ws_row.id;
      EXECUTE format(
        'INSERT INTO %I.asset_vulns SELECT c.* FROM public.asset_vulns c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
        target_schema
      ) USING ws_row.id;
      EXECUTE format(
        'INSERT INTO %I.asset_activity SELECT c.* FROM public.asset_activity c JOIN public.assets a ON a.id = c.asset_id WHERE a.workspace_id = $1',
        target_schema
      ) USING ws_row.id;
      EXECUTE format(
        'INSERT INTO %I.diagram_views SELECT c.* FROM public.diagram_views c JOIN public.diagrams d ON d.id = c.diagram_id WHERE d.workspace_id = $1',
        target_schema
      ) USING ws_row.id;
      EXECUTE format($sql$
        INSERT INTO %I.topo_edges
        SELECT * FROM public.topo_edges src WHERE
          (src.src_kind NOT IN ('container','service','task') OR
            (src.src_kind = 'container' AND EXISTS (SELECT 1 FROM public.containers c WHERE c.id = src.src_id AND c.workspace_id = $1)) OR
            (src.src_kind = 'service' AND EXISTS (SELECT 1 FROM public.services s WHERE s.id = src.src_id AND s.workspace_id = $1)) OR
            (src.src_kind = 'task' AND EXISTS (SELECT 1 FROM public.tasks t WHERE t.id = src.src_id AND t.workspace_id = $1)))
          AND (src.dst_kind NOT IN ('container','service','task') OR
            (src.dst_kind = 'container' AND EXISTS (SELECT 1 FROM public.containers c WHERE c.id = src.dst_id AND c.workspace_id = $1)) OR
            (src.dst_kind = 'service' AND EXISTS (SELECT 1 FROM public.services s WHERE s.id = src.dst_id AND s.workspace_id = $1)) OR
            (src.dst_kind = 'task' AND EXISTS (SELECT 1 FROM public.tasks t WHERE t.id = src.dst_id AND t.workspace_id = $1)))
      $sql$, target_schema) USING ws_row.id;
    END IF;

    UPDATE workspaces SET schema_name = target_schema WHERE id = ws_row.id;
  END LOOP;
END $$;
-- Departments with a schema are served from it, regardless of the old database field.
UPDATE workspaces
SET provision_status = 'ready', provisioned_at = COALESCE(provisioned_at, now())
WHERE schema_name IS NOT NULL;

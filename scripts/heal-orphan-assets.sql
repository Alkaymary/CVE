-- Copy public.assets rows into each department schema when they are missing.
-- Orphans appear when writes ran without a tenant context after schema provision.
DO $$
DECLARE
  r RECORD;
  inserted int;
BEGIN
  FOR r IN SELECT id, schema_name FROM workspaces WHERE schema_name IS NOT NULL LOOP
    EXECUTE format(
      'INSERT INTO %I.assets
         SELECT p.* FROM public.assets p
          WHERE p.workspace_id = %s
            AND NOT EXISTS (SELECT 1 FROM %I.assets a WHERE a.id = p.id)',
      r.schema_name, r.id, r.schema_name
    );
    GET DIAGNOSTICS inserted = ROW_COUNT;
    RAISE NOTICE 'workspace % (%) inserted % orphan asset(s)', r.id, r.schema_name, inserted;
  END LOOP;
END $$;

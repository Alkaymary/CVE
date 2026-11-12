-- Asset names become unique per workspace, not globally (ADR-0012).
-- Safe to run more than once. Apply when DB_SYNC=false.

DO $$
DECLARE idx record;
BEGIN
  FOR idx IN
    SELECT i.indexname
    FROM pg_indexes i
    WHERE i.schemaname = 'public'
      AND i.tablename = 'assets'
      AND i.indexdef LIKE 'CREATE UNIQUE INDEX%'
      AND i.indexdef LIKE '%(name)%'
      AND i.indexdef NOT LIKE '%(workspace_id, name)%'
  LOOP
    EXECUTE format('DROP INDEX IF EXISTS %I', idx.indexname);
  END LOOP;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS assets_workspace_name_uniq ON assets (workspace_id, name);

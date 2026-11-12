BEGIN;

CREATE TABLE IF NOT EXISTS "asset_activity" (
  "id" SERIAL NOT NULL,
  "asset_id" integer NOT NULL,
  "asset_name" character varying(200) NOT NULL,
  "category" character varying(30) NOT NULL,
  "action" character varying(60) NOT NULL,
  "outcome" character varying(20) NOT NULL,
  "details" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "reference_id" character varying(100),
  "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "asset_activity_pkey" PRIMARY KEY ("id")
);

-- Intentionally no FK: deleting an asset must not erase its audit history.
CREATE INDEX IF NOT EXISTS "asset_activity_asset_id_idx"
  ON "asset_activity" ("asset_id", "id");

CREATE UNIQUE INDEX IF NOT EXISTS "asset_activity_scan_reference_action_uniq"
  ON "asset_activity" ("category", "reference_id", "action")
  WHERE "category" = 'scan' AND "reference_id" IS NOT NULL;

-- Preserve existing scan reports in the new unified history. The report itself remains
-- in scan_runs and is opened by reference_id; only a safe summary is copied here.
INSERT INTO "asset_activity" (
  "asset_id", "asset_name", "category", "action", "outcome", "reference_id", "details", "occurred_at"
)
SELECT
  scan."asset_id",
  COALESCE(asset."name", 'Asset #' || scan."asset_id"::text),
  'scan',
  CASE
    WHEN scan."status" = 'queued' THEN 'scan.queued'
    WHEN scan."status" IN ('discovering', 'passive', 'active', 'evaluating') THEN 'scan.started'
    ELSE 'scan.finished'
  END,
  CASE scan."status"
    WHEN 'queued' THEN 'queued'
    WHEN 'completed' THEN 'success'
    WHEN 'partial' THEN 'warning'
    WHEN 'failed' THEN 'failed'
    WHEN 'cancelled' THEN 'cancelled'
    ELSE 'info'
  END,
  scan."id"::text,
  jsonb_build_object(
    'status', scan."status",
    'profile', jsonb_build_object(
      'mode', scan."profile"->>'mode',
      'fullScan', COALESCE((scan."profile"->>'fullScan')::boolean, false),
      'scopePath', scan."profile"->>'scopePath',
      'excludedPaths', COALESCE(scan."profile"->'excludedPaths', '[]'::jsonb),
      'engineKeys', COALESCE(scan."profile"->'engineKeys', '[]'::jsonb),
      'activeRules', COALESCE(scan."profile"->'activeRules', '[]'::jsonb),
      'maxPages', scan."profile"->'maxPages',
      'maxDurationSeconds', scan."profile"->'maxDurationSeconds'
    ),
    'createdAt', scan."created_at",
    'startedAt', scan."started_at",
    'finishedAt', scan."finished_at",
    'coverage', jsonb_build_object(
      'visited', jsonb_array_length(COALESCE(scan."coverage"->'visited', '[]'::jsonb)),
      'failed', jsonb_array_length(COALESCE(scan."coverage"->'failed', '[]'::jsonb)),
      'blockedRequests', COALESCE((scan."coverage"->>'blockedRequests')::integer, 0),
      'pageLimitReached', COALESCE((scan."coverage"->>'pageLimitReached')::boolean, false),
      'authenticated', COALESCE((scan."coverage"->>'authenticated')::boolean, false),
      'formsSubmitted', COALESCE((scan."coverage"->>'formsSubmitted')::boolean, false),
      'alertsTruncated', COALESCE((scan."coverage"->>'alertsTruncated')::boolean, false)
    ),
    'findingsCount', jsonb_array_length(COALESCE(scan."findings", '[]'::jsonb)),
    'warningCount', jsonb_array_length(COALESCE(scan."warnings", '[]'::jsonb)),
    'hasError', scan."error" IS NOT NULL
  ),
  COALESCE(scan."finished_at", scan."started_at", scan."created_at")
FROM "scan_runs" scan
LEFT JOIN "assets" asset ON asset."id" = scan."asset_id"
WHERE NOT EXISTS (
  SELECT 1
  FROM "asset_activity" activity
  WHERE activity."category" = 'scan'
    AND activity."reference_id" = scan."id"::text
    AND activity."action" = CASE
      WHEN scan."status" = 'queued' THEN 'scan.queued'
      WHEN scan."status" IN ('discovering', 'passive', 'active', 'evaluating') THEN 'scan.started'
      ELSE 'scan.finished'
    END
)
ORDER BY COALESCE(scan."finished_at", scan."started_at", scan."created_at"), scan."id"
ON CONFLICT DO NOTHING;

-- Establish a truthful starting point for each existing asset. Older technology
-- versions cannot be reconstructed because CVEM did not previously keep snapshots.
INSERT INTO "asset_activity" (
  "asset_id", "asset_name", "category", "action", "outcome", "reference_id", "details", "occurred_at"
)
SELECT
  asset."id",
  asset."name",
  'asset',
  'asset.history.started',
  'info',
  'baseline-v1',
  jsonb_build_object(
    'baseline', true,
    'status', asset."status",
    'criticality', asset."criticality",
    'vendor', asset."vendor",
    'product', asset."product",
    'version', asset."version",
    'serviceId', asset."service_id",
    'taskId', asset."task_id",
    'technologies', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'name', tech."name", 'vendor', tech."vendor", 'product', tech."product",
        'version', tech."version", 'confidence', tech."confidence", 'matchable', tech."matchable"
      ) ORDER BY tech."detected_at", tech."id")
      FROM "asset_techs" tech
      WHERE tech."asset_id" = asset."id"
    ), '[]'::jsonb)
  ),
  now()
FROM "assets" asset
WHERE NOT EXISTS (
  SELECT 1 FROM "asset_activity" activity
  WHERE activity."asset_id" = asset."id" AND activity."action" = 'asset.history.started'
);

COMMIT;

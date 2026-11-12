BEGIN;

ALTER TABLE "delivery_outbox"
  ADD COLUMN IF NOT EXISTS "event_id" uuid;

ALTER TABLE "delivery_outbox"
  ADD COLUMN IF NOT EXISTS "occurred_at" TIMESTAMP WITH TIME ZONE;

ALTER TABLE "delivery_outbox"
  ADD COLUMN IF NOT EXISTS "schema_version" integer NOT NULL DEFAULT 1;

UPDATE "delivery_outbox"
SET "event_id" = "delivery_id"
WHERE "event_id" IS NULL;

UPDATE "delivery_outbox"
SET "occurred_at" = "created_at"
WHERE "occurred_at" IS NULL;

COMMIT;

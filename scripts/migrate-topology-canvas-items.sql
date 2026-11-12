BEGIN;

CREATE TABLE IF NOT EXISTS "topology_canvas_items" (
  "id" SERIAL NOT NULL,
  "kind" character varying(20) NOT NULL,
  "content" text NOT NULL DEFAULT '',
  "x" double precision NOT NULL DEFAULT 100,
  "y" double precision NOT NULL DEFAULT 100,
  "width" double precision NOT NULL DEFAULT 220,
  "height" double precision NOT NULL DEFAULT 140,
  "tone" character varying(20) NOT NULL DEFAULT 'blue',
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "topology_canvas_items_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "topology_canvas_items_created_at_idx"
  ON "topology_canvas_items" ("created_at", "id");

COMMIT;

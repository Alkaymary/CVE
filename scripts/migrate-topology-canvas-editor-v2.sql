BEGIN;

ALTER TABLE "containers"
  ADD COLUMN IF NOT EXISTS "width" double precision NOT NULL DEFAULT 260,
  ADD COLUMN IF NOT EXISTS "height" double precision NOT NULL DEFAULT 150,
  ADD COLUMN IF NOT EXISTS "display_scope" character varying(20) NOT NULL DEFAULT 'descendants',
  ADD COLUMN IF NOT EXISTS "group_id" integer,
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

ALTER TABLE "services"
  ADD COLUMN IF NOT EXISTS "width" double precision NOT NULL DEFAULT 240,
  ADD COLUMN IF NOT EXISTS "height" double precision NOT NULL DEFAULT 140,
  ADD COLUMN IF NOT EXISTS "display_scope" character varying(20) NOT NULL DEFAULT 'descendants',
  ADD COLUMN IF NOT EXISTS "group_id" integer,
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

ALTER TABLE "tasks"
  ADD COLUMN IF NOT EXISTS "width" double precision NOT NULL DEFAULT 220,
  ADD COLUMN IF NOT EXISTS "height" double precision NOT NULL DEFAULT 130,
  ADD COLUMN IF NOT EXISTS "group_id" integer,
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

ALTER TABLE "topology_canvas_items"
  ADD COLUMN IF NOT EXISTS "image_data_url" text,
  ADD COLUMN IF NOT EXISTS "group_id" integer;

CREATE TABLE IF NOT EXISTS "topology_canvas_groups" (
  "id" SERIAL NOT NULL,
  "name" character varying(200) NOT NULL,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "topology_canvas_groups_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "topology_canvas_groups_name_idx"
  ON "topology_canvas_groups" ("name");
CREATE INDEX IF NOT EXISTS "containers_group_id_idx" ON "containers" ("group_id");
CREATE INDEX IF NOT EXISTS "services_group_id_idx" ON "services" ("group_id");
CREATE INDEX IF NOT EXISTS "tasks_group_id_idx" ON "tasks" ("group_id");
CREATE INDEX IF NOT EXISTS "topology_canvas_items_group_id_idx" ON "topology_canvas_items" ("group_id");

CREATE TABLE IF NOT EXISTS "topology_canvas_settings" (
  "id" integer NOT NULL DEFAULT 1,
  "name" character varying(200) NOT NULL DEFAULT 'Infrastructure',
  "representation_name" character varying(200) NOT NULL DEFAULT 'Security infrastructure',
  "logo_data_url" text,
  "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "topology_canvas_settings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "topology_canvas_settings_singleton_check" CHECK ("id" = 1)
);

COMMIT;

BEGIN;

ALTER TABLE "delivery_outbox"
  ADD COLUMN IF NOT EXISTS "channel" text NOT NULL DEFAULT 'http-webhook';

CREATE TABLE IF NOT EXISTS "email_subscriptions" (
  "id" SERIAL NOT NULL,
  "name" text NOT NULL,
  "recipients" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "events" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "active" boolean NOT NULL DEFAULT true,
  "consecutive_failures" integer NOT NULL DEFAULT 0,
  "disabled_at" TIMESTAMP WITH TIME ZONE,
  "disabled_reason" text,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "email_subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "delivery_outbox_channel_idx"
  ON "delivery_outbox" ("channel", "id");

COMMIT;

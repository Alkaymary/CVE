BEGIN;

CREATE TABLE IF NOT EXISTS "telegram_subscriptions" (
  "id" SERIAL NOT NULL,
  "name" text NOT NULL,
  "chat_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "events" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "active" boolean NOT NULL DEFAULT true,
  "consecutive_failures" integer NOT NULL DEFAULT 0,
  "disabled_at" TIMESTAMP WITH TIME ZONE,
  "disabled_reason" text,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "telegram_subscriptions_pkey" PRIMARY KEY ("id")
);

COMMIT;

-- Master-console identity realm (ADR-0029): the console signs in with its own
-- accounts, never with an application account.
--
-- Existing rows become `app`, and existing tokens keep working: a token without a
-- realm claim is treated as `app`. Usernames stay unique per realm, so the console
-- can hold `admin` without colliding with the application administrator.
--
-- Safe to run twice.

BEGIN;

ALTER TABLE users ADD COLUMN IF NOT EXISTS realm varchar(16) NOT NULL DEFAULT 'app';

DROP INDEX IF EXISTS "IDX_fe0bb3f6520ee0469504521e71";

CREATE UNIQUE INDEX IF NOT EXISTS users_realm_username_uniq ON users (realm, username);
CREATE INDEX IF NOT EXISTS users_realm_idx ON users (realm);

COMMIT;

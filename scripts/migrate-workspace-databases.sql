-- Dedicated workspace databases: provisioning metadata (ADR-0013).
-- Safe to run more than once. Apply when DB_SYNC=false.

ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS database_name varchar(64);
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS provision_status varchar(16) NOT NULL DEFAULT 'pending';
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS provisioned_at timestamptz;
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS provision_error text;

CREATE UNIQUE INDEX IF NOT EXISTS workspaces_database_name_uniq ON workspaces (database_name);

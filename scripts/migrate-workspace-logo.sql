-- Department logo (ADR-0016 data plane is unaffected; this is control metadata).
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS logo_data_url text;

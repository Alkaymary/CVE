-- Retire the mirrored user columns (ADR-0014, migration step 2).
--
-- Do NOT run this until every read path resolves tenant authority from
-- `memberships`. As of this commit the session, the guard, scopes and membership
-- administration do; the user list still displays `users.role`, and the API
-- still accepts it when a platform administrator edits an account.
--
-- Preconditions (all must return zero rows):
--   SELECT * FROM users WHERE role <> 'admin' AND workspace_id IS NULL;
--   SELECT * FROM users u WHERE u.role <> 'admin'
--     AND NOT EXISTS (SELECT 1 FROM memberships m WHERE m.user_id = u.id);
--   SELECT * FROM user_asset_scopes WHERE workspace_id IS NULL;
--   SELECT * FROM user_topology_scopes WHERE workspace_id IS NULL;
--
-- After the drop, `users.role` keeps only the platform meaning: 'admin' for a
-- platform operator, 'member' for everybody else.

ALTER TABLE users ALTER COLUMN role SET DEFAULT 'member';
UPDATE users SET role = 'member' WHERE role <> 'admin';
UPDATE users SET workspace_id = NULL, permissions = '[]'::jsonb, scope_all = true WHERE role = 'member';

ALTER TABLE users DROP COLUMN IF EXISTS workspace_id;
ALTER TABLE users DROP COLUMN IF EXISTS permissions;
ALTER TABLE users DROP COLUMN IF EXISTS scope_all;

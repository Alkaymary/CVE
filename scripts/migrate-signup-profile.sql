-- Signup profile: the personal and business details a self-serve signup must
-- collect, plus the plan it chooses. Applied to the account, the workspace and
-- the staging request so nothing is lost between request and activation.
ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name varchar(60);
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name varchar(60);
ALTER TABLE users ADD COLUMN IF NOT EXISTS birth_date date;
ALTER TABLE users ADD COLUMN IF NOT EXISTS nationality varchar(60);
ALTER TABLE users ADD COLUMN IF NOT EXISTS address_line text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone varchar(32);

ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS website varchar(200);
ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS phone varchar(32);

ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS first_name varchar(60);
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS last_name varchar(60);
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS birth_date date;
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS nationality varchar(60);
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS address_line text;
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS phone varchar(32);
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS business_address text;
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS business_website varchar(200);
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS business_phone varchar(32);
ALTER TABLE signup_requests ADD COLUMN IF NOT EXISTS plan_code varchar(32) NOT NULL DEFAULT 'free';

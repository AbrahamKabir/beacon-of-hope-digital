-- Step 1: extend app_role enum with super_admin.
-- Must be its own migration because Postgres forbids using a new enum value
-- in the same transaction that added it.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin' BEFORE 'admin';
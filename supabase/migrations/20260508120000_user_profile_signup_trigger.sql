/*
  # Auto-create user_profiles row on auth.users insert

  1. Purpose
    - Eliminate the client-side INSERT into user_profiles, which fails RLS
      (no INSERT policy + no session when email confirmation is on).
    - Run as SECURITY DEFINER so the insert bypasses RLS using the function
      owner's privileges.

  2. Changes
    - Add UNIQUE(user_id) on user_profiles so each auth user has exactly
      one profile (and to make the trigger idempotent).
    - New function public.handle_new_auth_user() that reads
      raw_user_meta_data for full_name / phone, looks up the 'customer'
      role, and inserts the profile row.
    - Trigger on_auth_user_created on auth.users AFTER INSERT.

  3. Security
    - SECURITY DEFINER with locked-down search_path = public, pg_temp.
    - Function is owned by postgres; revoke EXECUTE from PUBLIC so it
      only runs via the trigger.
*/

-- 1. Backfill any duplicate profiles before adding the unique constraint.
--    Keeps the oldest row per user_id; deletes the rest.
DELETE FROM user_profiles up
USING (
  SELECT user_id, MIN(created_at) AS keep_created_at
  FROM user_profiles
  GROUP BY user_id
  HAVING COUNT(*) > 1
) dup
WHERE up.user_id = dup.user_id
  AND up.created_at <> dup.keep_created_at;

ALTER TABLE user_profiles
  DROP CONSTRAINT IF EXISTS user_profiles_user_id_key;

ALTER TABLE user_profiles
  ADD CONSTRAINT user_profiles_user_id_key UNIQUE (user_id);

-- 2. Trigger function.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  customer_role_id uuid;
  meta_full_name text;
  meta_phone text;
BEGIN
  meta_full_name := NULLIF(NEW.raw_user_meta_data ->> 'full_name', '');
  meta_phone     := NULLIF(NEW.raw_user_meta_data ->> 'phone', '');

  SELECT id INTO customer_role_id
  FROM public.roles
  WHERE name = 'customer'
  LIMIT 1;

  INSERT INTO public.user_profiles (
    user_id,
    role_id,
    full_name,
    email,
    phone,
    phone_verified
  ) VALUES (
    NEW.id,
    customer_role_id,
    meta_full_name,
    NEW.email,
    meta_phone,
    false
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_auth_user() FROM PUBLIC;

-- 3. Trigger on auth.users.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_auth_user();

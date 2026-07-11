-- === Seed super_admin for arko47681@gmail.com (if user exists) ===
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'super_admin'::public.app_role
FROM auth.users
WHERE lower(email) = 'arko47681@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- Trigger to auto-promote that email on first signup (idempotent, one-shot).
CREATE OR REPLACE FUNCTION public.bootstrap_first_admin()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Auto-grant super_admin ONLY to the pre-approved seed email; no auto-role otherwise.
  IF lower(NEW.email) = 'arko47681@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'super_admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Ensure the trigger is bound to auth.users (idempotent).
DROP TRIGGER IF EXISTS on_auth_user_created_bootstrap_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_bootstrap_admin
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.bootstrap_first_admin();

-- === Helper: is caller admin-or-higher? ===
CREATE OR REPLACE FUNCTION public.is_at_least_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('super_admin','admin')
  )
$$;

-- Update editor helper to include super_admin.
CREATE OR REPLACE FUNCTION public.is_content_editor(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('super_admin','admin','editor')
  )
$$;

-- === Update assign/revoke: super_admin OR admin can call; only super_admin may touch super_admin role ===
CREATE OR REPLACE FUNCTION public.admin_assign_role(_target uuid, _role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_at_least_admin(auth.uid()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF _role IN ('super_admin','admin') AND NOT public.has_role(auth.uid(), 'super_admin') THEN
    RAISE EXCEPTION 'only super_admin can grant admin roles' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (_target, _role)
  ON CONFLICT (user_id, role) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_revoke_role(_target uuid, _role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cnt int;
BEGIN
  IF NOT public.is_at_least_admin(auth.uid()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF _role IN ('super_admin','admin') AND NOT public.has_role(auth.uid(), 'super_admin') THEN
    RAISE EXCEPTION 'only super_admin can revoke admin roles' USING ERRCODE = '42501';
  END IF;
  IF _role = 'super_admin' THEN
    SELECT count(*) INTO cnt FROM public.user_roles WHERE role = 'super_admin';
    IF cnt <= 1 THEN
      RAISE EXCEPTION 'cannot remove the last super_admin' USING ERRCODE = '23514';
    END IF;
  ELSIF _role = 'admin' THEN
    SELECT count(*) INTO cnt FROM public.user_roles WHERE role = 'admin';
    IF cnt <= 1 AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role='super_admin') THEN
      RAISE EXCEPTION 'cannot remove the last admin' USING ERRCODE = '23514';
    END IF;
  END IF;
  DELETE FROM public.user_roles WHERE user_id = _target AND role = _role;
END;
$$;

-- Expand admin_list_users_with_roles to allow super_admin (already had admin-only guard).
CREATE OR REPLACE FUNCTION public.admin_list_users_with_roles()
RETURNS TABLE(user_id uuid, email text, created_at timestamp with time zone, last_sign_in_at timestamp with time zone, roles app_role[])
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_at_least_admin(auth.uid()) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  SELECT u.id, u.email::text, u.created_at, u.last_sign_in_at,
         COALESCE(array_agg(ur.role) FILTER (WHERE ur.role IS NOT NULL), ARRAY[]::app_role[])
  FROM auth.users u
  LEFT JOIN public.user_roles ur ON ur.user_id = u.id
  GROUP BY u.id, u.email, u.created_at, u.last_sign_in_at
  ORDER BY u.created_at DESC;
END;
$$;

-- === Invites table ===
CREATE TABLE IF NOT EXISTS public.invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  role public.app_role NOT NULL DEFAULT 'editor',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','revoked')),
  token uuid NOT NULL DEFAULT gen_random_uuid(),
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS invites_email_pending_key
  ON public.invites (lower(email)) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS invites_token_idx ON public.invites (token);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.invites TO authenticated;
GRANT ALL ON public.invites TO service_role;

ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view invites"
  ON public.invites FOR SELECT TO authenticated
  USING (public.is_at_least_admin(auth.uid()));

CREATE POLICY "Admins can create invites"
  ON public.invites FOR INSERT TO authenticated
  WITH CHECK (public.is_at_least_admin(auth.uid()));

CREATE POLICY "Admins can update invites"
  ON public.invites FOR UPDATE TO authenticated
  USING (public.is_at_least_admin(auth.uid()))
  WITH CHECK (public.is_at_least_admin(auth.uid()));

CREATE POLICY "Admins can delete invites"
  ON public.invites FOR DELETE TO authenticated
  USING (public.is_at_least_admin(auth.uid()));

DROP TRIGGER IF EXISTS invites_updated_at ON public.invites;
CREATE TRIGGER invites_updated_at
  BEFORE UPDATE ON public.invites
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Verify invite token (public, safe read — only returns metadata for a valid unaccepted invite)
CREATE OR REPLACE FUNCTION public.verify_invite(_token uuid, _email text)
RETURNS TABLE (email text, role app_role, expires_at timestamptz, valid boolean)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT i.email, i.role, i.expires_at,
         (i.status = 'pending' AND i.expires_at > now() AND lower(i.email) = lower(_email)) AS valid
  FROM public.invites i
  WHERE i.token = _token
  LIMIT 1;
END;
$$;
REVOKE ALL ON FUNCTION public.verify_invite(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_invite(uuid, text) TO anon, authenticated, service_role;

-- Accept invite: called after Supabase auth has confirmed the user. Assigns the pre-configured role
-- and marks invite accepted. Runs with definer privs but only for the authenticated caller whose
-- email exactly matches the invite email.
CREATE OR REPLACE FUNCTION public.accept_invite(_token uuid)
RETURNS TABLE (assigned_role app_role)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  inv public.invites%ROWTYPE;
  caller_email text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'must be signed in' USING ERRCODE = '42501';
  END IF;

  SELECT email INTO caller_email FROM auth.users WHERE id = auth.uid();

  SELECT * INTO inv FROM public.invites
    WHERE token = _token FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'invite not found' USING ERRCODE = '42704';
  END IF;
  IF inv.status <> 'pending' THEN
    RAISE EXCEPTION 'invite already %', inv.status USING ERRCODE = '42501';
  END IF;
  IF inv.expires_at <= now() THEN
    RAISE EXCEPTION 'invite expired' USING ERRCODE = '42501';
  END IF;
  IF lower(inv.email) <> lower(caller_email) THEN
    RAISE EXCEPTION 'invite email mismatch' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (auth.uid(), inv.role)
  ON CONFLICT (user_id, role) DO NOTHING;

  UPDATE public.invites
    SET status = 'accepted', accepted_at = now()
    WHERE id = inv.id;

  RETURN QUERY SELECT inv.role;
END;
$$;
REVOKE ALL ON FUNCTION public.accept_invite(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_invite(uuid) TO authenticated, service_role;
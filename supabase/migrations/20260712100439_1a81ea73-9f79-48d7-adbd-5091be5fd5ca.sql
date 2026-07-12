
-- 1) Remove always-true INSERT policies on public form tables.
--    Submissions flow through server routes using the service role, which bypasses RLS.
DROP POLICY IF EXISTS "Anyone can submit a contact inquiry" ON public.contact_submissions;
DROP POLICY IF EXISTS "Anyone can submit a volunteer application" ON public.volunteer_applications;

-- 2) Tighten media_assets read: internal admin table, not needed by anon.
DROP POLICY IF EXISTS "Anyone can read media assets" ON public.media_assets;
CREATE POLICY "Editors can read media assets"
  ON public.media_assets
  FOR SELECT
  TO authenticated
  USING (public.is_content_editor(auth.uid()));

-- 3) site_settings: keep public read (intended), but drop the redundant duplicate
--    authenticated "editors read" policy that also uses USING(true).
DROP POLICY IF EXISTS "editors read site settings" ON public.site_settings;
-- Public read remains via the "public read site settings" policy (anon).
-- Grant authenticated SELECT as well so signed-in users can still read it.
DROP POLICY IF EXISTS "public read site settings" ON public.site_settings;
CREATE POLICY "public read site settings"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- 4) SECURITY DEFINER function exposure: restrict EXECUTE to roles that need it.

-- Trigger functions: no external callers.
REVOKE ALL ON FUNCTION public.bootstrap_first_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.log_user_role_change() FROM PUBLIC, anon, authenticated;

-- Admin-only RPCs: enforce role inside; still revoke from anon (only signed-in callers).
REVOKE ALL ON FUNCTION public.admin_assign_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_revoke_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_list_users_with_roles() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_assign_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_revoke_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_users_with_roles() TO authenticated;

-- Role/permission helpers: only signed-in users need them.
REVOKE ALL ON FUNCTION public.is_at_least_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_at_least_admin(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.my_roles() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_roles() TO authenticated;

-- Invite flow: caller must be signed in.
REVOKE ALL ON FUNCTION public.accept_invite(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_invite(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.verify_invite(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verify_invite(uuid, text) TO authenticated;

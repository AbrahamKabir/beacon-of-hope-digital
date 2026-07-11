REVOKE EXECUTE ON FUNCTION public.is_content_editor(uuid) FROM anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
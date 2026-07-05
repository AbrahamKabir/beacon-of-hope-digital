REVOKE EXECUTE ON FUNCTION public.recent_login_failures(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.recent_login_failures(TEXT, TEXT) TO service_role;
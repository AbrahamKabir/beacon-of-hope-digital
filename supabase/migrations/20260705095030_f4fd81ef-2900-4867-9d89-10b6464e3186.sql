-- Rate limiting for login attempts
CREATE TABLE public.login_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address TEXT NOT NULL,
  email TEXT NOT NULL,
  success BOOLEAN NOT NULL DEFAULT false,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX login_attempts_ip_time_idx ON public.login_attempts (ip_address, attempted_at DESC);
CREATE INDEX login_attempts_email_time_idx ON public.login_attempts (lower(email), attempted_at DESC);

GRANT ALL ON public.login_attempts TO service_role;
-- No anon/authenticated grants: only the server route (service role) touches this table.

ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;
-- No policies: table is fully locked to service_role.

-- Helper: count failures for an ip OR email in the last 15 minutes
CREATE OR REPLACE FUNCTION public.recent_login_failures(_ip TEXT, _email TEXT)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::int
  FROM public.login_attempts
  WHERE success = false
    AND attempted_at > (now() - interval '15 minutes')
    AND (ip_address = _ip OR lower(email) = lower(_email))
$$;
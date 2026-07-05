
-- App role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'editor', 'viewer');

-- user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Users can see their own roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Security definer role check (avoids recursion in policies)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Convenience: is caller an editor/admin
CREATE OR REPLACE FUNCTION public.is_content_editor(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin', 'editor')
  )
$$;

-- Admins may manage roles
CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- =====================================================
-- Tighten write policies on homepage CMS tables
-- =====================================================

DROP POLICY IF EXISTS "Authenticated users can manage slides" ON public.home_hero_slides;
CREATE POLICY "Editors can manage hero slides"
  ON public.home_hero_slides FOR ALL
  TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));

DROP POLICY IF EXISTS "Authenticated users can manage sections" ON public.home_sections;
CREATE POLICY "Editors can manage home sections"
  ON public.home_sections FOR ALL
  TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));

DROP POLICY IF EXISTS "Authenticated users can manage metrics" ON public.impact_metrics;
CREATE POLICY "Editors can manage impact metrics"
  ON public.impact_metrics FOR ALL
  TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));

DROP POLICY IF EXISTS "Authenticated users can manage founder profile" ON public.founder_profile;
CREATE POLICY "Editors can manage founder profile"
  ON public.founder_profile FOR ALL
  TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));


-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- =====================================================
-- home_hero_slides
-- =====================================================
CREATE TABLE public.home_hero_slides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_index INT NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL DEFAULT '',
  eyebrow TEXT,
  title TEXT NOT NULL,
  subtitle TEXT,
  cta_label TEXT,
  cta_href TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.home_hero_slides TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.home_hero_slides TO authenticated;
GRANT ALL ON public.home_hero_slides TO service_role;

ALTER TABLE public.home_hero_slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published slides are viewable by everyone"
  ON public.home_hero_slides FOR SELECT
  USING (is_published = true);

CREATE POLICY "Authenticated users can manage slides"
  ON public.home_hero_slides FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE TRIGGER trg_home_hero_slides_updated_at
  BEFORE UPDATE ON public.home_hero_slides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_home_hero_slides_order ON public.home_hero_slides(order_index) WHERE is_published;

-- =====================================================
-- home_sections (flexible editorial blocks by key)
-- =====================================================
CREATE TABLE public.home_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  eyebrow TEXT,
  title TEXT,
  body TEXT,
  media_url TEXT,
  media_alt TEXT,
  cta_label TEXT,
  cta_href TEXT,
  extra JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.home_sections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.home_sections TO authenticated;
GRANT ALL ON public.home_sections TO service_role;

ALTER TABLE public.home_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published sections are viewable by everyone"
  ON public.home_sections FOR SELECT
  USING (is_published = true);

CREATE POLICY "Authenticated users can manage sections"
  ON public.home_sections FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE TRIGGER trg_home_sections_updated_at
  BEFORE UPDATE ON public.home_sections
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =====================================================
-- impact_metrics
-- =====================================================
CREATE TABLE public.impact_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_index INT NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  value NUMERIC NOT NULL DEFAULT 0,
  suffix TEXT,
  description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.impact_metrics TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.impact_metrics TO authenticated;
GRANT ALL ON public.impact_metrics TO service_role;

ALTER TABLE public.impact_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published metrics are viewable by everyone"
  ON public.impact_metrics FOR SELECT
  USING (is_published = true);

CREATE POLICY "Authenticated users can manage metrics"
  ON public.impact_metrics FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE TRIGGER trg_impact_metrics_updated_at
  BEFORE UPDATE ON public.impact_metrics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =====================================================
-- founder_profile (single-row profile)
-- =====================================================
CREATE TABLE public.founder_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT,
  portrait_url TEXT,
  portrait_alt TEXT,
  short_bio TEXT,
  full_bio TEXT,
  born_on TEXT,
  birthplace TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.founder_profile TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.founder_profile TO authenticated;
GRANT ALL ON public.founder_profile TO service_role;

ALTER TABLE public.founder_profile ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active founder profile is viewable by everyone"
  ON public.founder_profile FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can manage founder profile"
  ON public.founder_profile FOR ALL
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE TRIGGER trg_founder_profile_updated_at
  BEFORE UPDATE ON public.founder_profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

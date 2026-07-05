
-- Speed up published-list and slug-detail reads for Programs, News, Founder, and page sections.
CREATE INDEX IF NOT EXISTS idx_programs_published_order
  ON public.programs (is_published, order_index) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_programs_slug_published
  ON public.programs (slug) WHERE is_published = true;

CREATE INDEX IF NOT EXISTS idx_news_published_at
  ON public.news_posts (is_published, published_at DESC) WHERE is_published = true;
CREATE INDEX IF NOT EXISTS idx_news_slug_published
  ON public.news_posts (slug) WHERE is_published = true;

CREATE INDEX IF NOT EXISTS idx_founder_active
  ON public.founder_profile (is_active) WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_page_sections_lookup
  ON public.page_sections (page_key, is_published, order_index) WHERE is_published = true;

CREATE INDEX IF NOT EXISTS idx_home_sections_key
  ON public.home_sections (section_key);
CREATE INDEX IF NOT EXISTS idx_home_hero_order
  ON public.home_hero_slides (order_index);
CREATE INDEX IF NOT EXISTS idx_impact_metrics_order
  ON public.impact_metrics (order_index);

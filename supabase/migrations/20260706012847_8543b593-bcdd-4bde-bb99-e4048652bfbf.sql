
-- ============ TESTIMONIALS ============
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author text NOT NULL,
  author_bn text,
  role text,
  role_bn text,
  quote text NOT NULL,
  quote_bn text,
  avatar_url text,
  program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL,
  featured boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.testimonials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published testimonials" ON public.testimonials
  FOR SELECT TO anon USING (published = true);
CREATE POLICY "editors read all testimonials" ON public.testimonials
  FOR SELECT TO authenticated USING (public.is_content_editor(auth.uid()));
CREATE POLICY "editors write testimonials" ON public.testimonials
  FOR ALL TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));
CREATE TRIGGER trg_testimonials_updated BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_testimonials_pub_sort ON public.testimonials (published, sort_order);
CREATE INDEX idx_testimonials_featured ON public.testimonials (featured) WHERE published = true;

-- ============ GALLERY ============
CREATE TABLE IF NOT EXISTS public.gallery_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  title_bn text,
  description text,
  description_bn text,
  cover_url text,
  program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL,
  sort_order int NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gallery_albums TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_albums TO authenticated;
GRANT ALL ON public.gallery_albums TO service_role;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published albums" ON public.gallery_albums
  FOR SELECT TO anon USING (published = true);
CREATE POLICY "editors read all albums" ON public.gallery_albums
  FOR SELECT TO authenticated USING (public.is_content_editor(auth.uid()));
CREATE POLICY "editors write albums" ON public.gallery_albums
  FOR ALL TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));
CREATE TRIGGER trg_albums_updated BEFORE UPDATE ON public.gallery_albums
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_albums_pub_sort ON public.gallery_albums (published, sort_order);

CREATE TABLE IF NOT EXISTS public.gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id uuid NOT NULL REFERENCES public.gallery_albums(id) ON DELETE CASCADE,
  media_url text NOT NULL,
  kind text NOT NULL DEFAULT 'image' CHECK (kind IN ('image','video')),
  caption text,
  caption_bn text,
  alt_text text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gallery_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gallery_items TO authenticated;
GRANT ALL ON public.gallery_items TO service_role;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read items of published albums" ON public.gallery_items
  FOR SELECT TO anon
  USING (EXISTS (SELECT 1 FROM public.gallery_albums a WHERE a.id = album_id AND a.published = true));
CREATE POLICY "editors read all items" ON public.gallery_items
  FOR SELECT TO authenticated USING (public.is_content_editor(auth.uid()));
CREATE POLICY "editors write items" ON public.gallery_items
  FOR ALL TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));
CREATE TRIGGER trg_items_updated BEFORE UPDATE ON public.gallery_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_items_album_sort ON public.gallery_items (album_id, sort_order);

-- ============ SITE SETTINGS (singleton) ============
CREATE TABLE IF NOT EXISTS public.site_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  phones jsonb NOT NULL DEFAULT '[]'::jsonb,
  emails jsonb NOT NULL DEFAULT '[]'::jsonb,
  address text,
  address_bn text,
  map_lat numeric,
  map_lng numeric,
  socials jsonb NOT NULL DEFAULT '{}'::jsonb,
  nav jsonb NOT NULL DEFAULT '[]'::jsonb,
  footer jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read site settings" ON public.site_settings
  FOR SELECT TO anon USING (true);
CREATE POLICY "editors read site settings" ON public.site_settings
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "editors write site settings" ON public.site_settings
  FOR ALL TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));
CREATE TRIGGER trg_site_settings_updated BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

-- ============ SEO SETTINGS ============
CREATE TABLE IF NOT EXISTS public.seo_settings (
  route_key text PRIMARY KEY,
  title text,
  title_bn text,
  description text,
  description_bn text,
  og_image_url text,
  canonical text,
  noindex boolean NOT NULL DEFAULT false,
  jsonld jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.seo_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seo_settings TO authenticated;
GRANT ALL ON public.seo_settings TO service_role;
ALTER TABLE public.seo_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read seo" ON public.seo_settings
  FOR SELECT TO anon USING (true);
CREATE POLICY "editors read seo" ON public.seo_settings
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "editors write seo" ON public.seo_settings
  FOR ALL TO authenticated
  USING (public.is_content_editor(auth.uid()))
  WITH CHECK (public.is_content_editor(auth.uid()));
CREATE TRIGGER trg_seo_updated BEFORE UPDATE ON public.seo_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ BANGLA COLUMNS + RELATIONS ============
ALTER TABLE public.programs
  ADD COLUMN IF NOT EXISTS title_bn text,
  ADD COLUMN IF NOT EXISTS summary_bn text,
  ADD COLUMN IF NOT EXISTS body_bn text;

ALTER TABLE public.news_posts
  ADD COLUMN IF NOT EXISTS title_bn text,
  ADD COLUMN IF NOT EXISTS excerpt_bn text,
  ADD COLUMN IF NOT EXISTS body_bn text,
  ADD COLUMN IF NOT EXISTS program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_news_program ON public.news_posts (program_id);

ALTER TABLE public.home_sections
  ADD COLUMN IF NOT EXISTS title_bn text,
  ADD COLUMN IF NOT EXISTS subtitle_bn text,
  ADD COLUMN IF NOT EXISTS body_bn text,
  ADD COLUMN IF NOT EXISTS visible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS sort_order int NOT NULL DEFAULT 0;

ALTER TABLE public.home_hero_slides
  ADD COLUMN IF NOT EXISTS title_bn text,
  ADD COLUMN IF NOT EXISTS subtitle_bn text,
  ADD COLUMN IF NOT EXISTS cta_label_bn text;

ALTER TABLE public.founder_profile
  ADD COLUMN IF NOT EXISTS name_bn text,
  ADD COLUMN IF NOT EXISTS title_bn text,
  ADD COLUMN IF NOT EXISTS bio_bn text,
  ADD COLUMN IF NOT EXISTS quote_bn text;

ALTER TABLE public.page_sections
  ADD COLUMN IF NOT EXISTS title_bn text,
  ADD COLUMN IF NOT EXISTS subtitle_bn text,
  ADD COLUMN IF NOT EXISTS body_bn text;

ALTER TABLE public.impact_metrics
  ADD COLUMN IF NOT EXISTS label_bn text,
  ADD COLUMN IF NOT EXISTS suffix_bn text;

-- Seed default SEO rows so /admin/content/seo has editable stubs.
INSERT INTO public.seo_settings (route_key, title, description) VALUES
  ('/', 'Abdul Ali Shebashram — A home of hope, care, and dignity', 'A humanitarian foundation caring for elders, healing families, and educating children in Bangladesh.'),
  ('/our-story', 'Our Story — Abdul Ali Shebashram', 'The origins, mission, and people behind Abdul Ali Shebashram.'),
  ('/our-work', 'Our Work — Programs of Abdul Ali Shebashram', 'Old-age home, medical center, school, and the programs we run each day.'),
  ('/news', 'News & Stories — Abdul Ali Shebashram', 'Updates, announcements, and stories from our campus and community.'),
  ('/gallery', 'Gallery — Abdul Ali Shebashram', 'Photographs and videos of our residents, students, and campus life.'),
  ('/transparency', 'Transparency — Abdul Ali Shebashram', 'Annual reports, financials, and how we steward every donation.'),
  ('/contact', 'Contact — Abdul Ali Shebashram', 'Reach us by phone, email, or visit our campus.'),
  ('/volunteer', 'Volunteer — Abdul Ali Shebashram', 'Give your time and skills to families that need them.'),
  ('/donate', 'Donate — Abdul Ali Shebashram', 'Support elders, patients, and children with a gift that reaches them directly.')
ON CONFLICT (route_key) DO NOTHING;

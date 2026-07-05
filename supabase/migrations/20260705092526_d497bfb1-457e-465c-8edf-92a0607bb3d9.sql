
-- programs
CREATE TABLE public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text,
  hero_image_url text,
  hero_image_alt text,
  body text,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  stats jsonb NOT NULL DEFAULT '[]'::jsonb,
  gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  order_index integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.programs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.programs TO authenticated;
GRANT ALL ON public.programs TO service_role;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published programs viewable by everyone" ON public.programs FOR SELECT USING (is_published = true);
CREATE POLICY "Editors can manage programs" ON public.programs FOR ALL TO authenticated USING (is_content_editor(auth.uid())) WITH CHECK (is_content_editor(auth.uid()));
CREATE TRIGGER programs_updated_at BEFORE UPDATE ON public.programs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- page_sections
CREATE TABLE public.page_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key text NOT NULL,
  section_key text NOT NULL,
  eyebrow text,
  title text,
  body text,
  media_url text,
  media_alt text,
  cta_label text,
  cta_href text,
  extra jsonb NOT NULL DEFAULT '{}'::jsonb,
  order_index integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (page_key, section_key)
);
GRANT SELECT ON public.page_sections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_sections TO authenticated;
GRANT ALL ON public.page_sections TO service_role;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published page sections viewable by everyone" ON public.page_sections FOR SELECT USING (is_published = true);
CREATE POLICY "Editors can manage page sections" ON public.page_sections FOR ALL TO authenticated USING (is_content_editor(auth.uid())) WITH CHECK (is_content_editor(auth.uid()));
CREATE TRIGGER page_sections_updated_at BEFORE UPDATE ON public.page_sections FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- news_posts
CREATE TABLE public.news_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text,
  body text,
  cover_url text,
  cover_alt text,
  category text,
  published_at timestamptz NOT NULL DEFAULT now(),
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.news_posts TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.news_posts TO authenticated;
GRANT ALL ON public.news_posts TO service_role;
ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published news viewable by everyone" ON public.news_posts FOR SELECT USING (is_published = true);
CREATE POLICY "Editors can manage news" ON public.news_posts FOR ALL TO authenticated USING (is_content_editor(auth.uid())) WITH CHECK (is_content_editor(auth.uid()));
CREATE TRIGGER news_posts_updated_at BEFORE UPDATE ON public.news_posts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- annual_reports
CREATE TABLE public.annual_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year integer NOT NULL UNIQUE,
  title text NOT NULL,
  summary text,
  file_url text,
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.annual_reports TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.annual_reports TO authenticated;
GRANT ALL ON public.annual_reports TO service_role;
ALTER TABLE public.annual_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published reports viewable by everyone" ON public.annual_reports FOR SELECT USING (is_published = true);
CREATE POLICY "Editors can manage reports" ON public.annual_reports FOR ALL TO authenticated USING (is_content_editor(auth.uid())) WITH CHECK (is_content_editor(auth.uid()));
CREATE TRIGGER annual_reports_updated_at BEFORE UPDATE ON public.annual_reports FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed programs
INSERT INTO public.programs (slug, name, tagline, hero_image_url, hero_image_alt, body, features, stats, order_index) VALUES
('old-age-home', 'Old Age Home', 'A home where age is honored.',
  'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=2000&q=80',
  'Elderly residents in a sunlit garden courtyard',
  'Twenty furnished private and semi-private rooms, three daily meals prepared with care, 24-hour supervision, on-site physiotherapy, and companionship — offered to elders regardless of religion, caste, or means. Our residents are treated as family, with dignity at the heart of every service.',
  '[
    {"title":"Furnished rooms","detail":"20 private and semi-private rooms with attached bathrooms."},
    {"title":"Three daily meals","detail":"Nutritious, home-style meals prepared by on-site kitchen staff."},
    {"title":"24-hour supervision","detail":"Trained caregivers on duty around the clock."},
    {"title":"On-site medical care","detail":"Weekly physician visits and daily nursing support."},
    {"title":"Library & prayer room","detail":"Spaces for reflection, reading, and community."},
    {"title":"Recreation","detail":"Gardens, group activities, and family visits welcomed."}
  ]'::jsonb,
  '[{"label":"Residents","value":"20+"},{"label":"Since","value":"2016"},{"label":"Staff on site","value":"12"}]'::jsonb,
  1),
('medical-center', 'Medical Center', 'Free care for those who need it most.',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=2000&q=80',
  'Doctor providing free medical care to elderly patient',
  'Regular checkups, weekly physician visits, medication assistance, and physiotherapy for our residents — extended freely to neighboring villagers through community health camps. Our aim is simple: no one in our reach should go without primary care.',
  '[
    {"title":"Weekly physician clinics","detail":"General medicine and geriatric consultations."},
    {"title":"Physiotherapy","detail":"Rehabilitation and mobility support for elderly patients."},
    {"title":"Community health camps","detail":"Quarterly free camps for neighboring villages."},
    {"title":"Medication assistance","detail":"Chronic disease medicines provided at no cost."}
  ]'::jsonb,
  '[{"label":"Patients / year","value":"2,400+"},{"label":"Free consultations","value":"100%"},{"label":"Health camps","value":"4/yr"}]'::jsonb,
  2),
('school', 'School', 'Learning as a way out.',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=2000&q=80',
  'Students learning computer skills in a training center',
  'Free English language and computer training courses for underprivileged learners — primarily women — with certificates on completion. Skills that translate directly into livelihoods, confidence, and independence.',
  '[
    {"title":"Computer Training Center","detail":"Basic to intermediate digital literacy with certification."},
    {"title":"English Language Center","detail":"Spoken and written English for daily and workplace use."},
    {"title":"Women-first admissions","detail":"Priority given to women and girls from low-income families."},
    {"title":"Zero fees","detail":"All courses, materials, and certificates are entirely free."}
  ]'::jsonb,
  '[{"label":"Students / year","value":"180+"},{"label":"Course fee","value":"Free"},{"label":"Women learners","value":"70%"}]'::jsonb,
  3);

-- Seed our-story sections
INSERT INTO public.page_sections (page_key, section_key, eyebrow, title, body, media_url, media_alt, order_index) VALUES
('our-story', 'origin', 'The Beginning', 'A trust built in a father''s memory.',
  'Abdul Ali Shebashram was founded by Dr. Md. Shajahan Kabir in honor of his father, Haji Abdul Ali — a man whose quiet generosity in the villages of Manikganj shaped a lifetime of service in his son. What began as a private promise became a public trust: a home, a clinic, and a school built on one plot of land in Harirampur.',
  'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=1600&q=80',
  'The founder walking through the campus', 1),
('our-story', 'campus', 'The Campus', 'Built in 2011. Opened in 2016.',
  'The physical campus was completed in 2011. After five years of preparation — staffing, licensing, and shaping a model of care that felt right — the doors opened to the first residents in 2016. Every room, every corridor, was designed around one question: how would we want our own parents to be treated?',
  null, null, 2),
('our-story', 'vision', 'The Vision', 'One family, in service to many.',
  'We are a small organization by design. We know every resident by name. We know the villagers who come to our clinic. We know the students who learn in our classrooms. The scale is intentional — care is what happens when a place stays small enough to remain human.',
  null, null, 3);

-- Seed transparency page
INSERT INTO public.page_sections (page_key, section_key, eyebrow, title, body, order_index) VALUES
('transparency', 'intro', 'Transparency', 'Honesty is the foundation of trust.',
  'We publish annual reports so every donor, volunteer, and partner can see exactly how funds are received and spent. No overhead disguised as programs. No inflated numbers. Just the year, in plain terms.', 1),
('transparency', 'allocation', 'How donations are used', 'Where every taka goes.',
  '68% direct program costs (food, medicine, teacher salaries, utilities). 22% resident care staff. 7% campus maintenance. 3% administration. Numbers are audited annually by an independent chartered accountant.', 2);

-- Seed annual reports
INSERT INTO public.annual_reports (year, title, summary, highlights) VALUES
(2024, 'Annual Report 2024', 'A year of steady growth — 22 residents cared for, 2,600 free consultations, and 190 students trained.',
  '["22 residents in continuous care","2,600 free medical consultations","190 students trained in English and computing","4 community health camps"]'::jsonb),
(2023, 'Annual Report 2023', 'Expanded physiotherapy capacity and launched our first women-only computer training cohort.',
  '["Physiotherapy room expanded","First women-only IT cohort graduated","3 community health camps","Kitchen renovation completed"]'::jsonb),
(2022, 'Annual Report 2022', 'Recovery year after pandemic disruption. Resident capacity restored to full occupancy.',
  '["Full occupancy restored","Post-pandemic health screenings","Volunteer program relaunched"]'::jsonb);

-- Seed news posts
INSERT INTO public.news_posts (slug, title, excerpt, body, cover_url, cover_alt, category, published_at) VALUES
('spring-health-camp-2026', 'Spring Health Camp Serves 340 Villagers',
  'Our quarterly community health camp brought free consultations, medications, and eye checkups to 340 residents from six surrounding villages.',
  'Over two days in early spring, the campus opened its clinic to neighbors from six surrounding villages. Volunteer physicians from Dhaka joined our resident medical staff to provide general consultations, blood pressure and diabetes screenings, eye checkups, and free medications. 340 villagers were seen — a record for a single camp.',
  'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=80',
  'Community health camp in progress', 'Medical Center', '2026-03-18T09:00:00Z'),
('women-cohort-graduation', 'Twenty-Six Women Graduate from Computer Training',
  'The winter cohort of our Computer Training Center celebrated graduation this month, with 26 women completing the intermediate certification.',
  'Twenty-six women — ranging in age from 18 to 42 — completed the intermediate certification program at our Computer Training Center. Each received a printed certificate, a resume drafted in our English class, and a small stipend to help with transportation to job interviews.',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1600&q=80',
  'Women graduating from computer training', 'School', '2026-02-05T10:00:00Z'),
('new-physiotherapy-equipment', 'New Physiotherapy Equipment Arrives',
  'Thanks to a matched donation, our medical wing has added modern physiotherapy equipment to better serve elderly residents.',
  'A matched donation from long-time supporters in the diaspora has allowed us to install modern physiotherapy equipment — including a mobility bar, treatment table, and TENS unit. Our two on-site physiotherapists say the difference has already been felt by residents recovering from strokes and joint surgery.',
  'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=1600&q=80',
  'New physiotherapy room', 'Old Age Home', '2026-01-12T09:00:00Z');

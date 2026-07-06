
-- 1. Extend media_assets with tags + section
ALTER TABLE public.media_assets
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS section text;

CREATE INDEX IF NOT EXISTS idx_media_assets_tags ON public.media_assets USING gin (tags);
CREATE INDEX IF NOT EXISTS idx_media_assets_section ON public.media_assets (section);

-- 2. Seed legacy /public images (idempotent by storage_path)
INSERT INTO public.media_assets (storage_path, public_url, filename, mime_type, alt_text, section, tags)
VALUES
  ('legacy/old-home-entrance.png',            '/Old%20home%20entrance.png',                     'Old home entrance.png',           'image/png', 'Front entrance of Abdul Ali Shebashram old-age home',              'programs', ARRAY['old-age-home','building','exterior','elders']),
  ('legacy/old-home-corridor.png',            '/Old%20home%20main%20building%20corridor.png',   'Old home main building corridor.png','image/png','Main corridor of the residential building',                       'programs', ARRAY['old-age-home','interior','building']),
  ('legacy/old-home-front-gate.png',          '/Upscaled%20image%20of%20old%20home%20front%20gate.png','Old home front gate.png',   'image/png', 'Front gate of the Shebashram campus',                             'hero',     ARRAY['old-age-home','exterior','gate']),
  ('legacy/inmate-birthday.png',              '/Inmate%20birthday%20celebration.png',           'Inmate birthday celebration.png', 'image/png', 'Elderly resident celebrating a birthday at the home',             'hero',     ARRAY['elders','celebration','community']),
  ('legacy/wholesome-inmate.png',             '/Wholesome%20moments%20with%20inmate.png',       'Wholesome moments with inmate.png','image/png','Warm moment shared with an elderly resident',                    'hero',     ARRAY['elders','care','community']),
  ('legacy/medical-center.png',               '/Medical%20Center%20in%20Old%20home.png',        'Medical Center in Old home.png',  'image/png', 'On-site medical center at the old-age home',                      'programs', ARRAY['medical','healthcare','clinic']),
  ('legacy/medical-checkup.png',              '/Medical%20Checkup%20in%20progress.png',         'Medical Checkup in progress.png', 'image/png', 'A physician conducting a checkup on a resident',                  'news',     ARRAY['medical','healthcare','checkup']),
  ('legacy/weekly-medical-checkup.png',       '/Weekly%20Medical%20Checkup%20Old%20home.png',   'Weekly Medical Checkup Old home.png','image/png','Weekly medical checkup session for residents and villagers',   'news',     ARRAY['medical','healthcare','camp']),
  ('legacy/computer-lab-classes.png',         '/Computer%20lab%20classes.png',                  'Computer lab classes.png',        'image/png', 'Students attending a computer training class',                    'programs', ARRAY['computer','education','training']),
  ('legacy/computer-lab-students.png',        '/Computer%20lab%20students.png',                 'Computer lab students.png',       'image/png', 'Women learning digital skills in the computer training center',   'news',     ARRAY['computer','education','women','training']),
  ('legacy/english-language-center.jpg',      '/English%20Language%20Language%20Learning%20Center.jpg','English Language Learning Center.jpg','image/jpeg','English Language Learning Center session in progress',      'programs', ARRAY['english','education','training']),
  ('legacy/slide1.jpeg',                      '/slide1.jpeg',                                   'slide1.jpeg',                     'image/jpeg','Legacy home slide 1 — community moment',                          'general',  ARRAY['legacy','community']),
  ('legacy/slide2.jpeg',                      '/slide2.jpeg',                                   'slide2.jpeg',                     'image/jpeg','Legacy home slide 2 — community moment',                          'general',  ARRAY['legacy','community']),
  ('legacy/thumb-imag-3414.jpg',              '/1596975728272_1596975643620_1596975635162_1596975630397_thumb_IMG_3414_1024.jpg','Legacy photo 3414','image/jpeg','Archival photograph from the Shebashram home','general',  ARRAY['legacy','archive']),
  ('legacy/thumb-imag-3417.jpg',              '/1596975731082_1596975644818_thumb_IMG_3417_1024.jpg','Legacy photo 3417',        'image/jpeg', 'Archival photograph from the Shebashram home',                    'general',  ARRAY['legacy','archive'])
ON CONFLICT DO NOTHING;

-- Fix the English center URL (typo above avoided by explicit correction)
UPDATE public.media_assets
  SET public_url = '/English%20Language%20Learning%20Center.jpg'
  WHERE storage_path = 'legacy/english-language-center.jpg';

-- 3. Map programs to legacy images
UPDATE public.programs
  SET hero_image_url = '/Old%20home%20entrance.png',
      hero_image_alt = 'Front entrance of Abdul Ali Shebashram old-age home'
  WHERE slug = 'old-age-home';

UPDATE public.programs
  SET hero_image_url = '/Medical%20Center%20in%20Old%20home.png',
      hero_image_alt = 'On-site medical center at the old-age home'
  WHERE slug = 'medical-center';

UPDATE public.programs
  SET hero_image_url = '/Computer%20lab%20classes.png',
      hero_image_alt = 'Students attending a computer training class'
  WHERE slug = 'school';

-- 4. Map news posts to legacy images
UPDATE public.news_posts
  SET cover_url = '/Weekly%20Medical%20Checkup%20Old%20home.png',
      cover_alt = 'Weekly medical checkup session for residents and villagers'
  WHERE slug = 'spring-health-camp-2026';

UPDATE public.news_posts
  SET cover_url = '/Computer%20lab%20students.png',
      cover_alt = 'Women learning digital skills in the computer training center'
  WHERE slug = 'women-cohort-graduation';

UPDATE public.news_posts
  SET cover_url = '/Medical%20Checkup%20in%20progress.png',
      cover_alt = 'A physician conducting a checkup on a resident'
  WHERE slug = 'new-physiotherapy-equipment';

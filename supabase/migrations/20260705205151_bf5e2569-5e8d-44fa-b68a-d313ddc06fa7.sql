
CREATE POLICY "Public can read media bucket"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'media');

CREATE POLICY "Editors can upload to media bucket"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.is_content_editor(auth.uid()));

CREATE POLICY "Editors can update media bucket objects"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_content_editor(auth.uid()))
  WITH CHECK (bucket_id = 'media' AND public.is_content_editor(auth.uid()));

CREATE POLICY "Editors can delete media bucket objects"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'media' AND public.is_content_editor(auth.uid()));

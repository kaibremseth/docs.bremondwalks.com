
CREATE TABLE public.generated_shorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL DEFAULT '',
  title text NOT NULL DEFAULT '',
  atmosphere_labels text[] NOT NULL DEFAULT '{}',
  source_name text NOT NULL DEFAULT '',
  clip_start numeric NOT NULL DEFAULT 0,
  clip_end numeric NOT NULL DEFAULT 0,
  crop_offset numeric NOT NULL DEFAULT 0.5,
  video_url text NOT NULL,
  thumbnail_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.generated_shorts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view generated shorts"
  ON public.generated_shorts FOR SELECT USING (true);

CREATE POLICY "Admins can insert generated shorts"
  ON public.generated_shorts FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update generated shorts"
  ON public.generated_shorts FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete generated shorts"
  ON public.generated_shorts FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER set_updated_at_generated_shorts
  BEFORE UPDATE ON public.generated_shorts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO storage.buckets (id, name, public)
  VALUES ('generated-shorts', 'generated-shorts', true)
  ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Admins can upload generated shorts files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'generated-shorts' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update generated shorts files"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'generated-shorts' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete generated shorts files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'generated-shorts' AND public.has_role(auth.uid(), 'admin'));


CREATE TABLE public.generated_thumbnails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL DEFAULT '',
  title text NOT NULL DEFAULT '',
  subtitle text NOT NULL DEFAULT '',
  atmosphere_labels text[] NOT NULL DEFAULT '{}',
  background_url text,
  image_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.generated_thumbnails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view generated thumbnails"
  ON public.generated_thumbnails FOR SELECT TO public USING (true);

CREATE POLICY "Admins can insert generated thumbnails"
  ON public.generated_thumbnails FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update generated thumbnails"
  ON public.generated_thumbnails FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete generated thumbnails"
  ON public.generated_thumbnails FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER set_generated_thumbnails_updated_at
  BEFORE UPDATE ON public.generated_thumbnails
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO storage.buckets (id, name, public) VALUES ('generated-thumbnails', 'generated-thumbnails', true)
  ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view generated thumbnail files"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'generated-thumbnails');

CREATE POLICY "Admins can upload generated thumbnail files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'generated-thumbnails' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update generated thumbnail files"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'generated-thumbnails' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete generated thumbnail files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'generated-thumbnails' AND has_role(auth.uid(), 'admin'::app_role));

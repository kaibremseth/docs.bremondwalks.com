
-- Storage bucket for tour thumbnails
INSERT INTO storage.buckets (id, name, public)
VALUES ('tour-thumbnails', 'tour-thumbnails', true)
ON CONFLICT (id) DO NOTHING;

-- Anyone can view thumbnails
CREATE POLICY "Public can view tour thumbnails"
ON storage.objects FOR SELECT
USING (bucket_id = 'tour-thumbnails');

-- Admins can upload/update/delete thumbnails
CREATE POLICY "Admins can upload tour thumbnails"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'tour-thumbnails' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update tour thumbnails"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'tour-thumbnails' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete tour thumbnails"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'tour-thumbnails' AND public.has_role(auth.uid(), 'admin'));

-- Filming tips table
CREATE TABLE public.filming_tips (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  category TEXT NOT NULL DEFAULT 'General',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.filming_tips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view filming tips"
ON public.filming_tips FOR SELECT
USING (true);

CREATE POLICY "Admins can insert filming tips"
ON public.filming_tips FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update filming tips"
ON public.filming_tips FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete filming tips"
ON public.filming_tips FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER set_filming_tips_updated_at
BEFORE UPDATE ON public.filming_tips
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Storage bucket for filming tip images (shares public read pattern)
INSERT INTO storage.buckets (id, name, public)
VALUES ('filming-tips', 'filming-tips', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view filming tip images"
ON storage.objects FOR SELECT
USING (bucket_id = 'filming-tips');

CREATE POLICY "Admins can upload filming tip images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'filming-tips' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update filming tip images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'filming-tips' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete filming tip images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'filming-tips' AND public.has_role(auth.uid(), 'admin'));

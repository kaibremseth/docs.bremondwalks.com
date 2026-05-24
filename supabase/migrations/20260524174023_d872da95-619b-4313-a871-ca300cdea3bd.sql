-- Outros table
CREATE TABLE public.generated_outros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT '',
  walk_type text NOT NULL DEFAULT '',
  duration text NOT NULL DEFAULT '',
  distance text NOT NULL DEFAULT '',
  steps text NOT NULL DEFAULT '',
  filmed_date text NOT NULL DEFAULT '',
  background_url text,
  background_video_url text,
  scene1_image_url text,
  scene2_image_url text,
  scene3_image_url text,
  scene4_image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.generated_outros ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view generated outros"
ON public.generated_outros FOR SELECT TO public USING (true);

CREATE POLICY "Admins can insert generated outros"
ON public.generated_outros FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update generated outros"
ON public.generated_outros FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete generated outros"
ON public.generated_outros FOR DELETE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_generated_outros_updated_at
BEFORE UPDATE ON public.generated_outros
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('generated-outros', 'generated-outros', true);

CREATE POLICY "Public can read generated outros bucket"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'generated-outros');

CREATE POLICY "Admins can upload to generated outros bucket"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'generated-outros' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update generated outros bucket"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'generated-outros' AND has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (bucket_id = 'generated-outros' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete from generated outros bucket"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'generated-outros' AND has_role(auth.uid(), 'admin'::app_role));
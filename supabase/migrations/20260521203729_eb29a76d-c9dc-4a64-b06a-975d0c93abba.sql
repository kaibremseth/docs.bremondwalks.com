CREATE TABLE IF NOT EXISTS public.atmosphere_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.atmosphere_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view atmosphere tags"
  ON public.atmosphere_tags FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert atmosphere tags"
  ON public.atmosphere_tags FOR INSERT
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update atmosphere tags"
  ON public.atmosphere_tags FOR UPDATE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete atmosphere tags"
  ON public.atmosphere_tags FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER atmosphere_tags_set_updated_at
  BEFORE UPDATE ON public.atmosphere_tags
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.atmosphere_tags (label) VALUES
  ('Rain Walks'),
  ('Night Walks'),
  ('Café Atmosphere'),
  ('Old Town'),
  ('Silent Walks'),
  ('River Walks'),
  ('Morning Walks')
ON CONFLICT (label) DO NOTHING;
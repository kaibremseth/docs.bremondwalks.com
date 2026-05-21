-- Discord integration settings (singleton row, admin-managed)
CREATE TABLE public.discord_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_url text,
  enabled boolean NOT NULL DEFAULT false,
  post_planned boolean NOT NULL DEFAULT true,
  post_completed boolean NOT NULL DEFAULT true,
  post_youtube_link boolean NOT NULL DEFAULT true,
  post_youtube_new boolean NOT NULL DEFAULT true,
  last_seen_video_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.discord_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can read settings (webhook is sensitive)
CREATE POLICY "Admins can view discord settings"
  ON public.discord_settings FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert discord settings"
  ON public.discord_settings FOR INSERT
  TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update discord settings"
  ON public.discord_settings FOR UPDATE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER set_discord_settings_updated_at
  BEFORE UPDATE ON public.discord_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed a single empty row so updates work without create logic
INSERT INTO public.discord_settings (enabled) VALUES (false);
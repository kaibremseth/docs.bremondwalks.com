ALTER TABLE public.tours
  ADD COLUMN IF NOT EXISTS filming_tip_id uuid REFERENCES public.filming_tips(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS custom_filming_tip text;

ALTER TABLE public.filming_tips
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';

CREATE INDEX IF NOT EXISTS tours_filming_tip_id_idx ON public.tours(filming_tip_id);
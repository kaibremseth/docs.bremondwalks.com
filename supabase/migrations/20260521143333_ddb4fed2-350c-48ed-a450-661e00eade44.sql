ALTER TABLE public.tours
  ADD COLUMN IF NOT EXISTS steps integer,
  ADD COLUMN IF NOT EXISTS atmosphere_tags text[];
ALTER TABLE public.app_settings
  ADD COLUMN IF NOT EXISTS kofi_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS kofi_url text NOT NULL DEFAULT 'https://ko-fi.com/bremondwalks',
  ADD COLUMN IF NOT EXISTS kofi_footer_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS kofi_community_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS kofi_popup_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS kofi_popup_delay integer NOT NULL DEFAULT 60,
  ADD COLUMN IF NOT EXISTS kofi_popup_title text NOT NULL DEFAULT 'Support BremondWalks',
  ADD COLUMN IF NOT EXISTS kofi_popup_description text NOT NULL DEFAULT 'If you enjoy the walks and would like to support future filming and travel, you can do so through Ko-fi.',
  ADD COLUMN IF NOT EXISTS kofi_popup_button_text text NOT NULL DEFAULT 'Visit Ko-fi';
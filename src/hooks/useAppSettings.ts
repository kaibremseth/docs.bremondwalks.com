import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AppSettings = {
  id: string;
  default_language: string;
  theme: string;
  brand_name: string;
  tagline: string | null;
  youtube_channel_id: string | null;
  discord_enabled: boolean;
  kofi_enabled: boolean;
  kofi_url: string;
  kofi_footer_enabled: boolean;
  kofi_community_enabled: boolean;
  kofi_popup_enabled: boolean;
  kofi_popup_delay: number;
  kofi_popup_title: string;
  kofi_popup_description: string;
  kofi_popup_button_text: string;
  // Links Hub
  links_enabled: boolean;
  links_hub_public_url: string;
  youtube_url: string;
  youtube_visible: boolean;
  youtube_label: string;
  app_url: string;
  app_visible: boolean;
  app_label: string;
  discord_url: string;
  discord_visible: boolean;
  discord_label: string;
  tiktok_url: string;
  tiktok_visible: boolean;
  tiktok_label: string;
  kofi_visible: boolean;
  kofi_label: string;
  website_url: string;
  website_visible: boolean;
  website_label: string;
  updated_at: string;
};

export function useAppSettings() {
  return useQuery({
    queryKey: ["app_settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as AppSettings | null;
    },
  });
}

export function useUpdateAppSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<Omit<AppSettings, "id" | "updated_at">> & { id: string }) => {
      const { id, ...rest } = patch;
      const { error } = await supabase.from("app_settings").update(rest).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["app_settings"] }),
  });
}

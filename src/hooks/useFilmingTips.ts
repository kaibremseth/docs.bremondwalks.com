import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type FilmingTip = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  category: string;
  tags: string[];
  created_at: string;
};

export function useFilmingTips() {
  return useQuery({
    queryKey: ["filming_tips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("filming_tips")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as FilmingTip[];
    },
  });
}

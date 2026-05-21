import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AtmosphereTag = { id: string; label: string };

export function useAtmosphereTags() {
  return useQuery({
    queryKey: ["atmosphere_tags"],
    queryFn: async (): Promise<AtmosphereTag[]> => {
      const { data, error } = await supabase
        .from("atmosphere_tags")
        .select("id, label")
        .order("label", { ascending: true });
      if (error) throw error;
      return (data ?? []) as AtmosphereTag[];
    },
  });
}

export function useAtmosphereTagMutations() {
  const qc = useQueryClient();
  const invalidate = () =>
    qc.invalidateQueries({ queryKey: ["atmosphere_tags"] });

  const create = useMutation({
    mutationFn: async (label: string) => {
      const clean = label.trim();
      if (!clean) throw new Error("Tag label is required");
      const { error } = await supabase
        .from("atmosphere_tags")
        .insert({ label: clean });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async (input: { id: string; label: string }) => {
      const clean = input.label.trim();
      if (!clean) throw new Error("Tag label is required");
      const { error } = await supabase
        .from("atmosphere_tags")
        .update({ label: clean })
        .eq("id", input.id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("atmosphere_tags")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { z } from "zod";

async function ensureAdmin(userId: string) {
  const { data } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (!data) throw new Response("Unauthorized", { status: 403 });
}

export const deleteTour = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) =>
    z.object({ id: z.string().uuid() }).parse(input)
  )
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const { error } = await supabaseAdmin
      .from("tours")
      .delete()
      .eq("id", data.id);
    if (error) throw error;
    return { success: true };
  });

// ---- Auto-create a draft "Pending Details" tour from a YouTube upload ----
const ImportSchema = z.object({
  videoId: z.string().min(1).max(40),
  title: z.string().min(1).max(300),
  url: z.string().url(),
  thumbnail: z.string().url().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
});

export const importYouTubeAsDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => ImportSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);

    // Skip if a tour with this YouTube URL already exists (any status).
    const { data: existing } = await supabaseAdmin
      .from("tours")
      .select("id, status")
      .eq("youtube_url", data.url)
      .maybeSingle();
    if (existing) return { created: false, id: existing.id, reason: "exists" };

    const tourDate = data.publishedAt
      ? new Date(data.publishedAt).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    const { data: inserted, error } = await supabaseAdmin
      .from("tours")
      .insert({
        title: data.title,
        city: "—",
        country: "—",
        tour_date: tourDate,
        status: "Pending Details",
        thumbnail_url: data.thumbnail ?? null,
        youtube_url: data.url,
      })
      .select("id")
      .single();
    if (error) throw error;
    return { created: true, id: inserted.id };
  });

// ---- Complete a Pending Details tour with real metadata ----
const CompleteSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(300),
  city: z.string().min(1).max(120),
  country: z.string().min(1).max(120),
  tour_date: z.string().min(1).max(40),
  notes: z.string().max(2000).optional().nullable(),
  distance_km: z.number().min(0).max(1000).nullable().optional(),
  duration_min: z.number().int().min(0).max(100000).nullable().optional(),
  steps: z.number().int().min(0).max(10_000_000).nullable().optional(),
  atmosphere_tags: z.array(z.string().min(1).max(40)).max(20).optional().nullable(),
  thumbnail_url: z.string().url().nullable().optional(),
  youtube_url: z.string().url().nullable().optional(),
  filming_tip_id: z.string().uuid().nullable().optional(),
  custom_filming_tip: z.string().max(2000).nullable().optional(),
});


export const completeTourDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => CompleteSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const { id, ...patch } = data;
    const { error } = await supabaseAdmin
      .from("tours")
      .update({ ...patch, status: "Completed" })
      .eq("id", id);
    if (error) throw error;
    return { success: true };
  });

// ---- Update only the filming tip on a tour (any status) ----
const TipUpdateSchema = z.object({
  id: z.string().uuid(),
  filming_tip_id: z.string().uuid().nullable(),
  custom_filming_tip: z.string().max(2000).nullable(),
});

export const updateTourFilmingTip = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => TipUpdateSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const { error } = await supabaseAdmin
      .from("tours")
      .update({
        filming_tip_id: data.filming_tip_id,
        custom_filming_tip: data.custom_filming_tip,
      })
      .eq("id", data.id);
    if (error) throw error;
    return { success: true };
  });

// ---- Generic update for any tour (planned/completed/pending) ----
const UpdateSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(300),
  city: z.string().min(1).max(120),
  country: z.string().min(1).max(120),
  tour_date: z.string().min(1).max(40),
  status: z.enum(["Planned", "Completed", "Pending Details"]),
  notes: z.string().max(2000).nullable().optional(),
  distance_km: z.number().min(0).max(1000).nullable().optional(),
  duration_min: z.number().int().min(0).max(100000).nullable().optional(),
  steps: z.number().int().min(0).max(10_000_000).nullable().optional(),
  atmosphere_tags: z.array(z.string().min(1).max(40)).max(20).nullable().optional(),
  thumbnail_url: z.string().url().nullable().optional(),
  youtube_url: z.string().url().nullable().optional(),
  filming_tip_id: z.string().uuid().nullable().optional(),
  custom_filming_tip: z.string().max(2000).nullable().optional(),
});

export const updateTour = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => UpdateSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const { id, ...patch } = data;
    const { error } = await supabaseAdmin
      .from("tours")
      .update(patch)
      .eq("id", id);
    if (error) throw error;
    return { success: true };
  });

// ---- Lightweight status-only update (used by inline dashboard toggle) ----
const StatusUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["Planned", "Completed", "Pending Details"]),
});

export const updateTourStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => StatusUpdateSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const { error } = await supabaseAdmin
      .from("tours")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw error;
    return { success: true };
  });


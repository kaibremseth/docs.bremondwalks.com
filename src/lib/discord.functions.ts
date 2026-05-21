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

type DiscordSettings = {
  id: string;
  webhook_url: string | null;
  enabled: boolean;
  post_planned: boolean;
  post_completed: boolean;
  post_youtube_link: boolean;
  post_youtube_new: boolean;
  last_seen_video_id: string | null;
};

async function getSettings(): Promise<DiscordSettings | null> {
  const { data } = await supabaseAdmin
    .from("discord_settings")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return (data as DiscordSettings | null) ?? null;
}

// ---- Settings: read (admin only) ----
export const getDiscordSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await ensureAdmin(context.userId);
    const s = await getSettings();
    if (!s) return null;
    // Return masked webhook so the URL isn't echoed back to the client UI
    const masked = s.webhook_url
      ? s.webhook_url.replace(/(.{0,40}).*/, "$1…")
      : null;
    return {
      id: s.id,
      hasWebhook: !!s.webhook_url,
      webhookMasked: masked,
      enabled: s.enabled,
      post_planned: s.post_planned,
      post_completed: s.post_completed,
      post_youtube_link: s.post_youtube_link,
      post_youtube_new: s.post_youtube_new,
    };
  });

// ---- Settings: update ----
const UpdateSchema = z.object({
  webhook_url: z
    .string()
    .url()
    .refine((u) => u.startsWith("https://discord.com/api/webhooks/") || u.startsWith("https://discordapp.com/api/webhooks/"), {
      message: "Must be a Discord webhook URL",
    })
    .optional()
    .nullable(),
  enabled: z.boolean().optional(),
  post_planned: z.boolean().optional(),
  post_completed: z.boolean().optional(),
  post_youtube_link: z.boolean().optional(),
  post_youtube_new: z.boolean().optional(),
});

type UpdateInput = z.infer<typeof UpdateSchema>;

export const updateDiscordSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => UpdateSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const current = await getSettings();
    const patch: UpdateInput = { ...data };
    // Allow explicit clear via empty string from UI
    if (data.webhook_url === "") patch.webhook_url = null;
    if (current) {
      const { error } = await supabaseAdmin
        .from("discord_settings")
        .update(patch)
        .eq("id", current.id);
      if (error) throw error;
    } else {
      const { error } = await supabaseAdmin.from("discord_settings").insert(patch);
      if (error) throw error;
    }
    return { success: true };
  });

// ---- Sending logic ----
const COLOR_EMBER = 0xe85d3a; // burnt orange
const COLOR_NAVY = 0x1e3a5f;
const COLOR_CREAM = 0xf5f0e0;

type Embed = {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  thumbnail?: { url: string };
  image?: { url: string };
  fields?: Array<{ name: string; value: string; inline?: boolean }>;
  footer?: { text: string };
  timestamp?: string;
};

async function send(webhookUrl: string, embed: Embed) {
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: "BremondWalks",
      embeds: [{ color: COLOR_EMBER, timestamp: new Date().toISOString(), ...embed }],
    }),
  });
  if (!res.ok && res.status !== 204) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Discord webhook failed: ${res.status} ${txt}`);
  }
}

// ---- Test send (admin only) ----
export const testDiscord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await ensureAdmin(context.userId);
    const s = await getSettings();
    if (!s?.webhook_url) throw new Error("No webhook configured.");
    await send(s.webhook_url, {
      title: "BremondWalks · Connected",
      description: "Discord integration is live. Cinematic walks incoming.",
      color: COLOR_EMBER,
      footer: { text: "BremondWalks · Creator Studio" },
    });
    return { success: true };
  });

// ---- Event notifications (called by other server fns / mutations) ----
const NotifyTourSchema = z.object({
  kind: z.enum(["planned", "completed", "youtube_link"]),
  title: z.string().min(1).max(200),
  city: z.string().min(1).max(120),
  country: z.string().min(1).max(120),
  date: z.string().min(1).max(40),
  notes: z.string().max(1000).optional().nullable(),
  thumbnail: z.string().url().optional().nullable(),
  youtube: z.string().url().optional().nullable(),
  distance_km: z.number().nullable().optional(),
  duration_min: z.number().nullable().optional(),
});

export const notifyTourEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => NotifyTourSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const s = await getSettings();
    if (!s?.enabled || !s.webhook_url) return { sent: false, reason: "disabled" };
    if (data.kind === "planned" && !s.post_planned) return { sent: false };
    if (data.kind === "completed" && !s.post_completed) return { sent: false };
    if (data.kind === "youtube_link" && !s.post_youtube_link) return { sent: false };

    const headline =
      data.kind === "planned"
        ? "New walk planned"
        : data.kind === "completed"
          ? "Walk completed · archived"
          : "YouTube link added";

    const fields: Embed["fields"] = [
      { name: "Destination", value: `${data.city}, ${data.country}`, inline: true },
      { name: "Date", value: new Date(data.date).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }), inline: true },
    ];
    if (data.distance_km != null) fields.push({ name: "Distance", value: `${data.distance_km} km`, inline: true });
    if (data.duration_min != null) fields.push({ name: "Duration", value: `${data.duration_min} min`, inline: true });
    if (data.youtube) fields.push({ name: "Watch", value: data.youtube });

    await send(s.webhook_url, {
      title: `${headline} · ${data.title}`,
      description: data.notes?.slice(0, 280) || undefined,
      url: data.youtube || undefined,
      image: data.thumbnail ? { url: data.thumbnail } : undefined,
      fields,
      footer: { text: "BremondWalks · 4K Walking Tours Across Europe" },
      color: data.kind === "completed" ? COLOR_CREAM : data.kind === "youtube_link" ? COLOR_EMBER : COLOR_NAVY,
    });
    return { sent: true };
  });

// ---- New YouTube upload detector (compares against last_seen_video_id) ----
const NotifyYTSchema = z.object({
  id: z.string().min(1).max(40),
  title: z.string().min(1).max(300),
  url: z.string().url(),
  thumbnail: z.string().url().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
});

export const notifyNewYouTubeUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => NotifyYTSchema.parse(input))
  .handler(async ({ data, context }) => {
    await ensureAdmin(context.userId);
    const s = await getSettings();
    if (!s) return { sent: false };
    if (s.last_seen_video_id === data.id) return { sent: false, reason: "already_seen" };

    const shouldPost = s.enabled && !!s.webhook_url && s.post_youtube_new;
    if (shouldPost && s.webhook_url) {
      await send(s.webhook_url, {
        title: `New upload · ${data.title}`,
        url: data.url,
        image: data.thumbnail ? { url: data.thumbnail } : undefined,
        color: COLOR_EMBER,
        footer: { text: "BremondWalks on YouTube" },
        timestamp: data.publishedAt || undefined,
      });
    }
    // Always advance the marker so we don't re-announce the same video
    await supabaseAdmin
      .from("discord_settings")
      .update({ last_seen_video_id: data.id })
      .eq("id", s.id);
    return { sent: shouldPost };
  });

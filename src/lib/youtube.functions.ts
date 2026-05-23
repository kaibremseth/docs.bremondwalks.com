import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function ensureAdmin(userId: string) {
  const { data } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (!data) throw new Response("Unauthorized", { status: 403 });
}

async function cacheVideos(channelId: string, videos: YouTubeVideo[]) {
  if (!videos.length) return;
  try {
    const rows = videos.map((v) => ({
      video_id: v.id,
      title: v.title,
      url: v.url,
      thumbnail_url: v.thumbnail,
      published_at: v.publishedAt || null,
      channel_id: channelId,
    }));
    const { error } = await supabaseAdmin
      .from("youtube_videos")
      .upsert(rows, { onConflict: "video_id" });
    if (error) console.warn("[youtube] cache upsert failed", error.message);
  } catch (err) {
    console.warn("[youtube] cache upsert threw", err);
  }
}

async function readCachedVideos(): Promise<{
  channelId: string;
  channelTitle: string;
  videos: YouTubeVideo[];
} | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from("youtube_videos")
      .select("*")
      .order("published_at", { ascending: false })
      .limit(50);
    if (error || !data?.length) return null;
    return {
      channelId: data[0].channel_id ?? "",
      channelTitle: "BremondWalks",
      videos: data.map((r) => ({
        id: r.video_id,
        title: r.title,
        url: r.url,
        thumbnail: r.thumbnail_url ?? `https://i.ytimg.com/vi/${r.video_id}/hqdefault.jpg`,
        publishedAt: r.published_at ?? "",
        channelTitle: "BremondWalks",
      })),
    };
  } catch {
    return null;
  }
}

export type YouTubeVideo = {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  publishedAt: string;
  channelTitle: string;
};

// Cache resolved channel IDs in memory per worker instance.
const channelIdCache = new Map<string, string>();

async function tryResolveFromUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        "accept-language": "en-US,en;q=0.9",
      },
    });
    if (!res.ok) {
      console.warn(`[youtube] resolve page ${url} returned ${res.status}`);
      return null;
    }
    const html = await res.text();
    const match =
      html.match(/"channelId":"(UC[\w-]{20,})"/) ||
      html.match(/"externalId":"(UC[\w-]{20,})"/) ||
      html.match(/channel\/(UC[\w-]{20,})/) ||
      html.match(/<meta itemprop="(?:channelId|identifier)" content="(UC[\w-]{20,})"/);
    return match ? match[1] : null;
  } catch (err) {
    console.warn(`[youtube] resolve page ${url} threw`, err);
    return null;
  }
}

async function resolveChannelId(handleOrId: string): Promise<string> {
  const raw = handleOrId.trim();
  if (/^UC[\w-]{20,}$/.test(raw)) return raw;

  const cached = channelIdCache.get(raw.toLowerCase());
  if (cached) return cached;

  const handle = raw.startsWith("@") ? raw : `@${raw}`;
  const bare = handle.slice(1);

  // Try multiple URL forms — modern handle page, /about, and legacy /c/ + /user/.
  const candidates = [
    `https://www.youtube.com/${encodeURIComponent(handle)}`,
    `https://www.youtube.com/${encodeURIComponent(handle)}/about`,
    `https://www.youtube.com/c/${encodeURIComponent(bare)}`,
    `https://www.youtube.com/user/${encodeURIComponent(bare)}`,
  ];

  for (const url of candidates) {
    const id = await tryResolveFromUrl(url);
    if (id) {
      channelIdCache.set(raw.toLowerCase(), id);
      console.log(`[youtube] resolved ${handle} → ${id} via ${url}`);
      return id;
    }
  }

  throw new Error(`Could not resolve YouTube channel ID for ${handle}.`);
}

function pick(xml: string, tag: string, after = 0): { value: string; end: number } | null {
  const open = xml.indexOf(`<${tag}`, after);
  if (open === -1) return null;
  const gt = xml.indexOf(">", open);
  const close = xml.indexOf(`</${tag}>`, gt);
  if (gt === -1 || close === -1) return null;
  return { value: xml.slice(gt + 1, close), end: close + tag.length + 3 };
}

function attr(xml: string, tag: string, attribute: string, after = 0): string | null {
  const open = xml.indexOf(`<${tag}`, after);
  if (open === -1) return null;
  const gt = xml.indexOf(">", open);
  if (gt === -1) return null;
  const slice = xml.slice(open, gt);
  const m = slice.match(new RegExp(`${attribute}="([^"]+)"`));
  return m ? m[1] : null;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function parseFeed(xml: string): YouTubeVideo[] {
  const channelTitle = decodeEntities(pick(xml, "title")?.value ?? "");
  const videos: YouTubeVideo[] = [];
  let cursor = 0;
  while (true) {
    const entryStart = xml.indexOf("<entry", cursor);
    if (entryStart === -1) break;
    const entryEnd = xml.indexOf("</entry>", entryStart);
    if (entryEnd === -1) break;
    const entry = xml.slice(entryStart, entryEnd);
    cursor = entryEnd + 8;

    const idTag = pick(entry, "yt:videoId");
    const titleTag = pick(entry, "title");
    const publishedTag = pick(entry, "published");
    const link = attr(entry, "link", "href");
    const thumb = attr(entry, "media:thumbnail", "url");
    if (!idTag || !titleTag) continue;
    const id = idTag.value.trim();
    videos.push({
      id,
      title: decodeEntities(titleTag.value),
      url: link ?? `https://www.youtube.com/watch?v=${id}`,
      thumbnail: thumb ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      publishedAt: publishedTag?.value ?? "",
      channelTitle,
    });
  }
  return videos;
}

const CHANNEL_HANDLE = "@bremondwalks";
// Hardcoded channel ID for BremondWalks. Avoids flaky handle→ID HTML scraping.
const KNOWN_CHANNEL_ID = "UCu-8n78-VAmrvAxpEi8isVQ";

async function fetchFeed(): Promise<{
  channelId: string;
  channelTitle: string;
  videos: YouTubeVideo[];
}> {
  const channelId = KNOWN_CHANNEL_ID || (await resolveChannelId(CHANNEL_HANDLE));
  // Cache-bust so YouTube's CDN and any in-between proxies don't serve a stale feed.
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}&_=${Date.now()}`;
  const res = await fetch(url, {
    headers: {
      accept: "application/atom+xml,application/xml",
      "cache-control": "no-cache",
      pragma: "no-cache",
    },
    // @ts-expect-error - Cloudflare-specific hint; harmless elsewhere
    cf: { cacheTtl: 0, cacheEverything: false },
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[youtube] RSS fetch failed", res.status, detail.slice(0, 200));
    throw new Error(`YouTube RSS returned ${res.status}`);
  }
  const xml = await res.text();
  const videos = parseFeed(xml);
  return {
    channelId,
    channelTitle: videos[0]?.channelTitle ?? "BremondWalks",
    videos,
  };
}

export const fetchYouTubeVideos = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const result = await fetchFeed();
      await cacheVideos(result.channelId, result.videos);
      return result;
    } catch (err) {
      console.error("[youtube] fetchYouTubeVideos error, trying cache", err);
      const cached = await readCachedVideos();
      if (cached) return cached;
      throw err;
    }
  },
);

// Admin-triggered manual refresh: bypasses caches, returns the latest entry
// so the client can immediately ping Discord via notifyNewYouTubeUpload.
export const refreshYouTubeFeed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await ensureAdmin(context.userId);
    try {
      const result = await fetchFeed();
      await cacheVideos(result.channelId, result.videos);
      console.log(
        `[youtube] manual refresh ok · ${result.videos.length} videos · latest=${result.videos[0]?.id ?? "none"}`,
      );
      return { ...result, refreshedAt: new Date().toISOString() };
    } catch (err) {
      console.error("[youtube] manual refresh failed", err);
      throw err;
    }
  });

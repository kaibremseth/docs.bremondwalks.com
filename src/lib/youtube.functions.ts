import { createServerFn } from "@tanstack/react-start";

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

async function resolveChannelId(handleOrId: string): Promise<string> {
  const raw = handleOrId.trim();
  if (/^UC[\w-]{20,}$/.test(raw)) return raw;

  const cached = channelIdCache.get(raw.toLowerCase());
  if (cached) return cached;

  const handle = raw.startsWith("@") ? raw : `@${raw}`;
  const res = await fetch(`https://www.youtube.com/${encodeURIComponent(handle)}`, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      "accept-language": "en-US,en;q=0.9",
    },
  });
  if (!res.ok) {
    throw new Error(`YouTube channel page returned ${res.status}`);
  }
  const html = await res.text();
  const match =
    html.match(/"channelId":"(UC[\w-]{20,})"/) ||
    html.match(/channel\/(UC[\w-]{20,})/) ||
    html.match(/"externalId":"(UC[\w-]{20,})"/);
  if (!match) {
    throw new Error("Could not resolve YouTube channel ID from handle.");
  }
  channelIdCache.set(raw.toLowerCase(), match[1]);
  return match[1];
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

async function fetchFeed(): Promise<{
  channelId: string;
  channelTitle: string;
  videos: YouTubeVideo[];
}> {
  const channelId = await resolveChannelId(CHANNEL_HANDLE);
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
      return await fetchFeed();
    } catch (err) {
      console.error("[youtube] fetchYouTubeVideos error", err);
      throw err;
    }
  },
);

// Admin-triggered manual refresh: bypasses caches, returns the latest entry
// so the client can immediately ping Discord via notifyNewYouTubeUpload.
export const refreshYouTubeFeed = createServerFn({ method: "POST" }).handler(
  async () => {
    try {
      const result = await fetchFeed();
      console.log(
        `[youtube] manual refresh ok · ${result.videos.length} videos · latest=${result.videos[0]?.id ?? "none"}`,
      );
      return { ...result, refreshedAt: new Date().toISOString() };
    } catch (err) {
      console.error("[youtube] manual refresh failed", err);
      throw err;
    }
  },
);

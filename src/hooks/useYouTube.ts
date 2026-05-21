import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef } from "react";
import { fetchYouTubeVideos, type YouTubeVideo } from "@/lib/youtube.functions";
import { notifyNewYouTubeUpload } from "@/lib/discord.functions";
import { useAuth } from "@/hooks/useAuth";

export type { YouTubeVideo };

export function extractYouTubeId(url?: string | null): string | null {
  if (!url) return null;
  const patterns = [
    /[?&]v=([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export function useYouTube() {
  const fn = useServerFn(fetchYouTubeVideos);
  const notify = useServerFn(notifyNewYouTubeUpload);
  const { isAdmin } = useAuth();
  const announcedRef = useRef<string | null>(null);

  const query = useQuery({
    queryKey: ["youtube", "bremondwalks"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 2,
    refetchInterval: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  // Admin-only: when we see a newest video that we haven't reported, ping Discord.
  // The server keeps a marker so only true new uploads trigger a message.
  useEffect(() => {
    if (!isAdmin) return;
    const latest = query.data?.videos?.[0];
    if (!latest) return;
    if (announcedRef.current === latest.id) return;
    announcedRef.current = latest.id;
    notify({
      data: {
        id: latest.id,
        title: latest.title,
        url: latest.url,
        thumbnail: latest.thumbnail ?? null,
        publishedAt: latest.publishedAt ?? null,
      },
    }).catch(() => {});
  }, [isAdmin, query.data, notify]);

  return query;
}

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef } from "react";
import { fetchYouTubeVideos, type YouTubeVideo } from "@/lib/youtube.functions";
import { notifyNewYouTubeUpload } from "@/lib/discord.functions";
import { importYouTubeAsDraft } from "@/lib/tours.functions";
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
  const importDraft = useServerFn(importYouTubeAsDraft);
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const announcedRef = useRef<string | null>(null);
  const importedRef = useRef<Set<string>>(new Set());

  const query = useQuery({
    queryKey: ["youtube", "bremondwalks"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 2,
    refetchInterval: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  // Admin-only: when a new video shows up, ping Discord AND
  // auto-create a draft "Pending Details" tour the admin can complete.
  useEffect(() => {
    if (!isAdmin) return;
    const latest = query.data?.videos?.[0];
    if (!latest) return;
    if (announcedRef.current !== latest.id) {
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
    }
    if (!importedRef.current.has(latest.id)) {
      importedRef.current.add(latest.id);
      importDraft({
        data: {
          videoId: latest.id,
          title: latest.title,
          url: latest.url,
          thumbnail: latest.thumbnail ?? null,
          publishedAt: latest.publishedAt ?? null,
        },
      })
        .then((res) => {
          if (res?.created) qc.invalidateQueries({ queryKey: ["tours"] });
        })
        .catch(() => {});
    }
  }, [isAdmin, query.data, notify, importDraft, qc]);

  return query;
}

import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { fetchYouTubeVideos, type YouTubeVideo } from "@/lib/youtube.functions";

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
  return useQuery({
    queryKey: ["youtube", "bremondwalks"],
    queryFn: () => fn(),
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });
}

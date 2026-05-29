import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { useYouTube } from "@/hooks/useYouTube";
import { useT } from "@/i18n/LanguageProvider";
import { Youtube, ExternalLink } from "lucide-react";
import { VideoCardSkeleton } from "@/components/Skeletons";
import { SupportCard } from "@/components/SupportCard";

export const Route = createFileRoute("/_app/videos")({
  head: () => ({
    meta: [{ title: "Video Archive — BremondWalks" }],
  }),
  component: VideosPage,
});

function VideosPage() {
  const { t } = useT();
  const { data, isLoading, error } = useYouTube();

  return (
    <div>
      <PageHeader
        eyebrow={t("videos.eyebrow")}
        title={t("videos.title")}
        subtitle={
          data?.channelTitle
            ? t("videos.subWithChannel", { channel: data.channelTitle })
            : t("videos.sub")
        }
      />

      {isLoading && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-up">
              <VideoCardSkeleton />
            </div>
          ))}
        </div>
      )}
      {error && (
        <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">
          {t("videos.error")}
        </div>
      )}
      {data && data.videos.length === 0 && (
        <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">
          {t("videos.empty")}
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
        {data?.videos.map((v) => (
          <a
            key={v.id}
            href={v.url}
            target="_blank"
            rel="noreferrer"
            className="group glass rounded-2xl overflow-hidden hover:border-primary/40 transition-colors"
          >
            <div className="relative aspect-video overflow-hidden">
              <img
                src={v.thumbnail}
                alt={v.title}
                loading="lazy"
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
              <div className="absolute top-3 left-3 h-8 w-8 rounded-full bg-primary/90 grid place-items-center text-primary-foreground">
                <Youtube className="h-4 w-4" />
              </div>
            </div>
            <div className="p-4">
              <div className="text-sm text-cream line-clamp-2 group-hover:text-primary transition-colors">
                {v.title}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>
                  {v.publishedAt
                    ? new Date(v.publishedAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : ""}
                </span>
                <ExternalLink className="h-3 w-3" />
              </div>
            </div>
          </a>
        ))}
      </div>

      <SupportCard />
    </div>
  );
}

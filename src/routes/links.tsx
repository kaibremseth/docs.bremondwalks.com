import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { Download, ExternalLink, Youtube, MessageCircle, Music2, Coffee, Globe, Smartphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAppSettings, type AppSettings } from "@/hooks/useAppSettings";

const DEFAULT_LINKS_URL = "https://app.bremondwalks.com/links";

export const Route = createFileRoute("/links")({
  head: () => ({
    meta: [
      { title: "BremondWalks Links" },
      {
        name: "description",
        content:
          "Official BremondWalks links. Watch cinematic 4K walking tours, explore the app, join Discord, follow on TikTok and support the project.",
      },
      { property: "og:title", content: "BremondWalks Links" },
      {
        property: "og:description",
        content:
          "Official BremondWalks links. Watch cinematic 4K walking tours, explore the app, join Discord, follow on TikTok and support the project.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: DEFAULT_LINKS_URL },
    ],
    links: [{ rel: "canonical", href: DEFAULT_LINKS_URL }],
  }),
  component: LinksHubPage,
});

type LinkRow = {
  key: string;
  label: string;
  url: string;
  icon: React.ReactNode;
  visible: boolean;
};

// Reject obvious AI prompt / placeholder text leaking from drafts.
function isPromptLikeTitle(title?: string | null): boolean {
  if (!title) return true;
  const t = title.trim();
  if (t.length < 3 || t.length > 120) return true;
  const lower = t.toLowerCase();
  const banned = [
    "create a ",
    "generate ",
    "prompt",
    "ultra realistic",
    "cinematic advertisement",
    "lorem ipsum",
  ];
  return banned.some((b) => lower.includes(b));
}

function LinksHubPage() {
  const { data: settings, isLoading } = useAppSettings();

  const { data: latestTour } = useQuery({
    queryKey: ["links", "latest-tour"],
    queryFn: async () => {
      const { data } = await supabase
        .from("tours")
        .select("id,title,city,country,thumbnail_url,tour_date,youtube_url")
        .eq("status", "Completed")
        .order("tour_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const { data: latestVideo } = useQuery({
    queryKey: ["links", "latest-video"],
    queryFn: async () => {
      const { data } = await supabase
        .from("youtube_videos")
        .select("id,title,thumbnail_url,url,published_at")
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const links = useMemo<LinkRow[]>(() => {
    if (!settings) return [];
    const s = settings as AppSettings;
    return [
      {
        key: "youtube",
        label: s.youtube_label || "Watch on YouTube",
        url: s.youtube_url,
        visible: s.youtube_visible,
        icon: <Youtube className="h-5 w-5" />,
      },
      {
        key: "app",
        label: s.app_label || "Open the App",
        url: s.app_url,
        visible: s.app_visible,
        icon: <Smartphone className="h-5 w-5" />,
      },
      {
        key: "discord",
        label: s.discord_label || "Join Discord",
        url: s.discord_url,
        visible: s.discord_visible && !!s.discord_url,
        icon: <MessageCircle className="h-5 w-5" />,
      },
      {
        key: "tiktok",
        label: s.tiktok_label || "Follow on TikTok",
        url: s.tiktok_url,
        visible: s.tiktok_visible,
        icon: <Music2 className="h-5 w-5" />,
      },
      {
        key: "kofi",
        label: s.kofi_label || "Support on Ko-fi",
        url: s.kofi_url,
        visible: s.kofi_visible && !!s.kofi_url,
        icon: <Coffee className="h-5 w-5" />,
      },
      {
        key: "website",
        label: s.website_label || "Visit Website",
        url: s.website_url,
        visible: s.website_visible,
        icon: <Globe className="h-5 w-5" />,
      },
    ].filter((l) => l.visible && l.url);
  }, [settings]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background grid place-items-center text-muted-foreground text-sm">
        Loading…
      </div>
    );
  }

  if (settings && !settings.links_enabled) {
    return (
      <div className="min-h-screen bg-background grid place-items-center px-6 text-center">
        <div className="max-w-md">
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary/80 mb-3">
            BremondWalks
          </div>
          <h1 className="font-display text-3xl text-cream">
            Links coming soon
          </h1>
          <p className="text-sm text-muted-foreground mt-3">
            Real places. Real atmosphere.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-cream relative overflow-hidden">
      {/* Atmospheric backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[520px] w-[520px] rounded-full bg-primary/15 blur-[140px]" />
        <div className="absolute bottom-0 left-1/4 h-[320px] w-[320px] rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <main className="relative mx-auto w-full max-w-md px-5 pt-14 pb-16 sm:pt-20">
        {/* Hero */}
        <header className="text-center animate-fade-up">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/40 grid place-items-center text-primary-foreground font-display text-2xl shadow-[0_0_40px_oklch(0.72_0.18_50/0.35)]">
            B
          </div>
          <div className="text-[10px] uppercase tracking-[0.4em] text-primary/80 mt-5">
            BremondWalks
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-cream mt-2 leading-[1.05]">
            Real places. Real atmosphere.
          </h1>
          <p className="text-sm text-muted-foreground mt-4 max-w-sm mx-auto">
            Explore all official BremondWalks destinations, communities and
            content from one place.
          </p>
        </header>

        {/* Links */}
        <nav className="mt-10 space-y-3" aria-label="Official links">
          {links.map((l, i) => (
            <a
              key={l.key}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-3 rounded-2xl glass-strong border border-cream/10 px-5 py-4 hover:border-primary/40 hover:shadow-[0_0_24px_oklch(0.72_0.18_50/0.25)] transition-all animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="h-10 w-10 shrink-0 grid place-items-center rounded-xl bg-primary/10 border border-primary/20 text-primary group-hover:bg-primary/20 transition-colors">
                {l.icon}
              </span>
              <span className="flex-1 text-sm sm:text-base font-medium text-cream">
                {l.label}
              </span>
              <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </a>
          ))}
        </nav>

        {/* Latest Walk */}
        {latestTour && !isPromptLikeTitle(latestTour.title) ? (
          <LatestCard
            eyebrow="Latest Walk"
            title={latestTour.title ?? ""}
            subtitle={[latestTour.city, latestTour.country].filter(Boolean).join(", ")}
            thumbnail={latestTour.thumbnail_url}
            href={latestTour.youtube_url ?? undefined}
          />
        ) : (
          <EmptyLatestCard eyebrow="Latest Walk" message="No walks published yet." />
        )}

        {/* Latest Video */}
        {latestVideo && !isPromptLikeTitle(latestVideo.title) ? (
          <LatestCard
            eyebrow="Latest Video"
            title={latestVideo.title ?? ""}
            thumbnail={latestVideo.thumbnail_url}
            href={latestVideo.url}
            cta="Watch"
          />
        ) : (
          <EmptyLatestCard eyebrow="Latest Video" message="No videos published yet." />
        )}


        {/* QR */}
        <QrSection url={(settings?.links_hub_public_url?.trim() || DEFAULT_LINKS_URL)} />

        <footer className="mt-12 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          © BremondWalks
        </footer>
      </main>
    </div>
  );
}

function LatestCard({
  eyebrow,
  title,
  subtitle,
  thumbnail,
  href,
  cta,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  thumbnail?: string | null;
  href?: string;
  cta?: string;
}) {
  const content = (
    <div className="rounded-2xl glass-strong border border-cream/10 overflow-hidden hover:border-primary/40 transition-all">
      {thumbnail && (
        <div className="aspect-video w-full bg-navy/60 overflow-hidden">
          <img
            src={thumbnail}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="p-4">
        <div className="text-[10px] uppercase tracking-[0.3em] text-primary/80">
          {eyebrow}
        </div>
        <div className="mt-1 text-cream font-medium leading-snug line-clamp-2">
          {title}
        </div>
        {subtitle && (
          <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>
        )}
        {cta && (
          <div className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary">
            {cta} <ExternalLink className="h-3 w-3" />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mt-6 animate-fade-up">
      {href ? (
        <a href={href} target="_blank" rel="noreferrer">
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
}

function EmptyLatestCard({ eyebrow, message }: { eyebrow: string; message: string }) {
  return (
    <div className="mt-6 animate-fade-up">
      <div className="rounded-2xl glass-strong border border-cream/10 p-5 text-center">
        <div className="text-[10px] uppercase tracking-[0.3em] text-primary/80">
          {eyebrow}
        </div>
        <div className="text-sm text-muted-foreground mt-2">{message}</div>
      </div>
    </div>
  );
}


function QrSection({ url }: { url: string }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(url, {
      margin: 1,
      width: 512,
      color: {
        dark: "#F5E9D7",
        light: "#0B142000",
      },
      errorCorrectionLevel: "M",
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [url]);

  return (
    <section className="mt-10 rounded-2xl glass-strong border border-cream/10 p-6 text-center animate-fade-up">
      <div className="text-[10px] uppercase tracking-[0.3em] text-primary/80">
        Share BremondWalks
      </div>
      <h2 className="font-display text-xl text-cream mt-1">
        Scan to access all official links
      </h2>
      <p className="text-xs text-muted-foreground mt-2 max-w-xs mx-auto">
        Perfect for stickers, business cards, supporter packs and event
        handouts.
      </p>
      <div className="mt-5 mx-auto h-52 w-52 rounded-2xl bg-navy/60 border border-cream/10 grid place-items-center overflow-hidden">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR code for ${url}`}
            className="h-full w-full object-contain p-3"
          />
        ) : (
          <div className="text-xs text-muted-foreground">Generating…</div>
        )}
      </div>
      {dataUrl && (
        <a
          href={dataUrl}
          download="bremondwalks-links-qr.png"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_24px_oklch(0.72_0.18_50/0.5)] transition-all"
        >
          <Download className="h-4 w-4" />
          Download PNG
        </a>
      )}
      <p className="mt-3 text-[10px] uppercase tracking-[0.25em] text-muted-foreground break-all">
        QR code for {url}
      </p>
    </section>
  );
}

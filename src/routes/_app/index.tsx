import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { FeaturedLatestWalk } from "@/components/FeaturedLatestWalk";
import { EuropeMap } from "@/components/EuropeMap";
import { useTours, type TourStatus } from "@/hooks/useTours";
import { useYouTube } from "@/hooks/useYouTube";
import { RandomFilmingTip } from "@/components/RandomFilmingTip";

import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/i18n/LanguageProvider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { updateTourStatus } from "@/lib/tours.functions";
import { toast } from "sonner";
import heroImg from "@/assets/hero.jpg";
import {
  ArrowUpRight,
  Compass,
  Film,
  Globe2,
  MapPin,
  Sparkles,
  Plus,
  Footprints,
  Clock,
  Youtube,
  Pencil,
} from "lucide-react";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: "BremondWalks — 4K Walking Tours Across Europe" },
      {
        name: "description",
        content:
          "Creator dashboard for BremondWalks — cinematic 4K walking tours across European cities.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useTours();
  const { data: yt } = useYouTube();
  const { isAdmin } = useAuth();
  const { t } = useT();
  const qc = useQueryClient();
  const updateStatus = useServerFn(updateTourStatus);
  const statusMutation = useMutation({
    mutationFn: (vars: { id: string; status: TourStatus }) =>
      updateStatus({ data: vars }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tours"] });
      toast.success(t("tour.status.updated"));
    },
    onError: (err) => toast.error((err as Error).message),
  });
  const upcoming = data?.upcoming ?? [];
  const completed = data?.completed ?? [];
  const pending = data?.pending ?? [];
  const all = data?.all ?? [];
  const next = upcoming[0];

  const totalKm = completed.reduce((s, tour) => s + (tour.distanceKm ?? 0), 0);
  const totalMin = completed.reduce((s, tour) => s + (tour.durationMin ?? 0), 0);
  const totalHours = Math.round(totalMin / 60);
  const videoCount = completed.filter((tour) => !!tour.youtube).length;

  const statCards = [
    { label: t("dash.stat.upcoming"), value: upcoming.length, icon: Compass, hint: t("dash.hint.plannedWalks") },
    { label: t("dash.stat.completed"), value: completed.length, icon: Film, hint: t("dash.hint.publishedTours") },
    { label: t("dash.stat.cities"), value: new Set(all.map((tour) => tour.city)).size, icon: MapPin, hint: t("dash.hint.filmedIn") },
    { label: t("dash.stat.countries"), value: new Set(all.map((tour) => tour.country)).size, icon: Globe2, hint: t("dash.hint.acrossEurope") },
    { label: t("dash.stat.totalKm"), value: totalKm.toFixed(1), icon: Footprints, hint: t("dash.hint.onFoot") },
    { label: t("dash.stat.videos"), value: videoCount, icon: Youtube, hint: t("dash.hint.onYoutube") },
    { label: t("dash.stat.hours"), value: totalHours, icon: Clock, hint: t("dash.hint.minTotal", { min: totalMin }) },
  ];

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl glass-strong animate-fade-up">
        <div className="absolute inset-0">
          <img src={heroImg} alt="Cinematic European night walk" width={1920} height={900}
            className="h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
        </div>
        <div className="relative p-8 md:p-12 max-w-2xl">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-primary/90 mb-4">
            <Sparkles className="h-3 w-3" />
            {t("dash.eyebrow")}
          </div>
          <h1 className="font-display text-5xl md:text-6xl text-cream leading-[1.02] text-ember-glow">
            {t("dash.heroLine1")}
            <br />
            <span className="text-primary italic">{t("dash.heroLine2")}</span>
          </h1>
          <p className="mt-5 text-sm md:text-base text-cream/70 leading-relaxed max-w-lg">
            {t("dash.heroSub")}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {isAdmin && (
              <Link to="/add"
                className="group inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.5)] transition-all">
                <Plus className="h-4 w-4" />
                {t("dash.planNew")}
                <ArrowUpRight className="h-3.5 w-3.5 -mr-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            )}
            <Link to="/completed"
              className="inline-flex items-center gap-2 rounded-full glass border-cream/20 px-5 py-2.5 text-sm text-cream hover:border-primary/40 transition-colors">
              {t("dash.browseArchive")}
            </Link>
          </div>
        </div>
      </section>

      <FeaturedLatestWalk tour={completed[0]} />



      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4 animate-fade-up" style={{ animationDelay: "100ms" }}>
        {statCards.map((s) => (
          <div key={s.label} className="relative glass rounded-2xl p-5 hover:border-primary/30 transition-colors overflow-hidden">
            <div className="absolute -top-8 -right-8 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
            <div className="flex items-start justify-between relative">
              <div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{s.label}</div>
                <div className="font-display text-4xl text-cream mt-2 leading-none">{s.value}</div>
                <div className="text-[11px] text-muted-foreground mt-2">{s.hint}</div>
              </div>
              <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center text-primary">
                <s.icon className="h-4 w-4" />
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="grid lg:grid-cols-3 gap-5 animate-fade-up" style={{ animationDelay: "200ms" }}>
        {next && (
          <div className="lg:col-span-2 relative overflow-hidden rounded-2xl glass-strong">
            <div className="grid md:grid-cols-2">
              <div className="relative aspect-[4/3] md:aspect-auto">
                <img src={next.thumbnail} alt={next.city} loading="lazy" width={1280} height={768}
                  className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ink/80 md:to-ink/95" />
              </div>
              <div className="p-6 md:p-8 flex flex-col justify-center">
                <div className="text-[10px] uppercase tracking-[0.3em] text-primary mb-3">{t("dash.nextDestination")}</div>
                <h3 className="font-display text-4xl text-cream leading-tight">{next.city}</h3>
                <div className="text-sm text-muted-foreground mt-1">
                  {next.country} ·{" "}
                  {new Date(next.date).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}
                </div>
                <p className="mt-4 text-sm text-cream/70 leading-relaxed">{next.notes}</p>
                <div className="mt-5 flex items-center gap-3">
                  <Link to="/upcoming"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary hover:gap-3 transition-all">
                    {t("dash.openItinerary")} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/edit/$id"
                      params={{ id: next.id }}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-cream/60 hover:text-primary transition-colors"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-5">
          <div className="rounded-2xl glass p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{t("dash.recentUploads")}</div>
            <ul className="mt-4 space-y-3">
              {completed.slice(0, 4).map((tour) => (
                <li key={tour.id} className="flex items-center gap-3 group cursor-pointer">
                  <div className="relative h-12 w-16 rounded-lg overflow-hidden border border-border/40 shrink-0">
                    <img src={tour.thumbnail} alt={tour.city} loading="lazy" width={1280} height={768}
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-cream truncate group-hover:text-primary transition-colors">{tour.title}</div>
                    <div className="text-[11px] text-muted-foreground">{tour.city} · {tour.distanceKm} km</div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </li>
              ))}
            </ul>
          </div>
          <RandomFilmingTip />
        </div>

      </section>

      {all.length > 0 && (
        <section className="animate-fade-up" style={{ animationDelay: "220ms" }}>
          <div className="glass-strong rounded-2xl p-4 md:p-6 ambient-shadow">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-primary/90">Atlas</div>
                <h3 className="font-display text-2xl text-cream mt-1">Across Europe</h3>
              </div>
              <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_var(--ember)]" />
                  Filmed
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cream/60" />
                  Planned
                </span>
              </div>
            </div>
            <EuropeMap tours={all} emptyLabel="No tours mapped yet" />
          </div>
        </section>
      )}



      {isAdmin && pending.length > 0 && (
        <section className="animate-fade-up" style={{ animationDelay: "250ms" }}>
          <div className="glass-strong rounded-2xl p-6 border border-amber-400/30">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-amber-300">
                  Imported from YouTube
                </div>
                <h3 className="font-display text-2xl text-cream mt-1">
                  {pending.length} {pending.length === 1 ? "draft needs" : "drafts need"} details
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Add city, distance and duration so each walk counts toward your real statistics.
                </p>
              </div>
            </div>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {pending.slice(0, 6).map((tour) => (
                <li key={tour.id}>
                  <Link
                    to="/edit/$id"
                    params={{ id: tour.id }}
                    className="group flex items-center gap-3 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 hover:bg-amber-500/10 hover:border-amber-400/40 transition-colors"
                  >
                    <div className="relative h-12 w-16 rounded-lg overflow-hidden border border-border/40 shrink-0">
                      <img
                        src={tour.thumbnail}
                        alt={tour.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-cream truncate group-hover:text-amber-200 transition-colors">
                        {tour.title}
                      </div>
                      <div className="text-[11px] text-amber-300/80 uppercase tracking-[0.2em] mt-0.5">
                        Needs Details
                      </div>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="animate-fade-up" style={{ animationDelay: "300ms" }}>
        <PageHeader
          eyebrow={t("dash.onHorizon")}
          title={t("dash.upcomingWalks")}
          subtitle={t("dash.upcomingSub")}
          actions={
            <Link to="/upcoming"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary hover:gap-3 transition-all">
              {t("dash.viewAll")} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {upcoming.map((tour) => (
            <TourCard
              key={tour.id}
              tour={tour}
              onStatusChange={
                isAdmin
                  ? (id, status) => statusMutation.mutate({ id, status })
                  : undefined
              }
              statusChanging={
                statusMutation.isPending &&
                statusMutation.variables?.id === tour.id
              }
            />
          ))}
        </div>
      </section>

      {yt && yt.videos.length > 0 && (
        <section className="animate-fade-up" style={{ animationDelay: "400ms" }}>
          <PageHeader
            eyebrow={t("dash.latestVideos")}
            title={yt.channelTitle || "BremondWalks"}
            subtitle={t("dash.latestVideosSub")}
            actions={
              <Link
                to="/videos"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary hover:gap-3 transition-all"
              >
                {t("dash.viewAll")} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {yt.videos.slice(0, 6).map((v) => (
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
                  <div className="mt-2 text-[11px] text-muted-foreground">
                    {v.publishedAt
                      ? new Date(v.publishedAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : ""}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

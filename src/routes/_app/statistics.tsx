import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { useTours } from "@/hooks/useTours";
import { useCityCoords, projectEurope } from "@/hooks/useGeocode";
import { Footprints, Film, Globe2, Clock, MapPin } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_app/statistics")({
  head: () => ({
    meta: [
      { title: "Statistics — BremondWalks" },
      { name: "description", content: "Walking statistics across Europe." },
    ],
  }),
  component: Stats,
});

function StatBox({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  hint: string;
}) {
  return (
    <div className="glass rounded-2xl p-5 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
      <div className="flex items-start justify-between relative">
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
          <div className="font-display text-4xl text-cream mt-2">{value}</div>
          <div className="text-[11px] text-muted-foreground mt-1">{hint}</div>
        </div>
        <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

function Stats() {
  const { data } = useTours();
  const { t } = useT();
  const all = data?.all ?? [];
  const completedTours = data?.completed ?? [];
  const plannedTours = data?.upcoming ?? [];

  const cities = Array.from(new Set(all.map((t) => t.city)));
  const countries = new Set(all.map((t) => t.country)).size;
  const totalKm = completedTours.reduce((s, t) => s + (t.distanceKm ?? 0), 0);
  const walkingHours = Math.round(
    completedTours.reduce((s, t) => s + (t.durationMin ?? 0), 0) / 60,
  );
  const uploadedVideos = completedTours.filter((t) => !!t.youtube).length;

  const coords = useCityCoords(all.map((t) => ({ city: t.city, country: t.country })));
  const positioned = all
    .map((t) => {
      const p = coords[`${t.city}|${t.country}`];
      if (!p) return null;
      const { x, y } = projectEurope(p);
      return { tour: t, x, y };
    })
    .filter((v): v is { tour: typeof all[number]; x: number; y: number } => !!v);

  const completedPositions = positioned.filter((p) => p.tour.status === "Completed");

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={t("stats.eyebrow")}
        title={t("stats.title")}
        subtitle={t("stats.sub")}
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up">
        <StatBox icon={Globe2} label={t("stats.countries")} value={countries} hint={t("stats.visited")} />
        <StatBox icon={MapPin} label={t("stats.citiesFilmed")} value={cities.length} hint={t("dash.hint.acrossEurope")} />
        <StatBox icon={Clock} label={t("stats.walkingHours")} value={walkingHours} hint={t("stats.kmOnFoot", { km: totalKm.toFixed(1) })} />
        <StatBox icon={Film} label={t("stats.uploadedVideos")} value={uploadedVideos} hint={t("stats.in4k")} />
      </section>

      <section className="grid lg:grid-cols-3 gap-5 animate-fade-up" style={{ animationDelay: "100ms" }}>
        <div className="lg:col-span-2 glass-strong rounded-2xl p-6 relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-primary/90">{t("stats.atlas")}</div>
              <h3 className="font-display text-2xl text-cream mt-1">{t("stats.europeCoverage")}</h3>
            </div>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_var(--ember)]" /> {t("stats.filmed")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cream/60" /> {t("stats.planned")}
              </span>
            </div>
          </div>

          <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-border/40 bg-navy/40">
            <svg viewBox="0 0 100 60" className="absolute inset-0 h-full w-full">
              <defs>
                <radialGradient id="land" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="oklch(0.27 0.04 255)" />
                  <stop offset="100%" stopColor="oklch(0.17 0.03 255)" />
                </radialGradient>
              </defs>
              <path
                d="M8 30 Q 6 20 14 14 Q 22 6 32 10 Q 40 2 50 8 Q 62 4 72 12 Q 82 14 86 22 Q 92 28 88 36 Q 86 46 78 50 Q 70 56 60 54 Q 52 60 42 56 Q 32 58 24 52 Q 14 50 10 42 Q 6 36 8 30 Z"
                fill="url(#land)"
                stroke="oklch(0.72 0.18 50 / 0.25)"
                strokeWidth="0.3"
              />
              {completedPositions.map((p, i) => {
                const next = completedPositions[(i + 1) % completedPositions.length];
                if (!next || completedPositions.length < 2) return null;
                return (
                  <line
                    key={p.tour.id}
                    x1={p.x}
                    y1={p.y}
                    x2={next.x}
                    y2={next.y}
                    stroke="oklch(0.72 0.18 50 / 0.4)"
                    strokeWidth="0.2"
                    strokeDasharray="0.6 0.6"
                  />
                );
              })}
              {positioned.map((p) => {
                const isCompleted = p.tour.status === "Completed";
                return (
                  <g key={p.tour.id}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isCompleted ? 1.1 : 0.8}
                      fill={isCompleted ? "oklch(0.72 0.18 50)" : "oklch(0.92 0.03 85 / 0.7)"}
                    />
                    {isCompleted && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="2.2"
                        fill="none"
                        stroke="oklch(0.72 0.18 50 / 0.35)"
                        strokeWidth="0.2"
                        className="animate-glow-pulse"
                      />
                    )}
                    <text
                      x={p.x + 1.5}
                      y={p.y + 0.6}
                      fontSize="1.6"
                      fill="oklch(0.92 0.03 85 / 0.8)"
                      fontFamily="Inter"
                    >
                      {p.tour.city}
                    </text>
                  </g>
                );
              })}
            </svg>
            {all.length === 0 && (
              <div className="absolute inset-0 grid place-items-center text-xs text-muted-foreground">
                {t("stats.noTours")}
              </div>
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            {t("stats.walkingJournal")}
          </div>
          <div className="mt-4 space-y-4">
            {completedTours.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("stats.noCompleted")}</p>
            ) : (
              completedTours.slice(0, 5).map((tour) => (
                <div key={tour.id} className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center text-primary">
                    <Footprints className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-cream truncate">{tour.city}</div>
                    <div className="h-1 bg-navy/60 rounded-full mt-1 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary/60 to-primary"
                        style={{ width: `${Math.min(100, ((tour.distanceKm ?? 0) / 10) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {tour.distanceKm ?? 0} km
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-6 pt-4 border-t border-border/40 grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">{t("stats.planned")}</div>
              <div className="text-cream font-display text-xl mt-1">{plannedTours.length}</div>
            </div>
            <div>
              <div className="text-muted-foreground text-[10px] uppercase tracking-[0.2em]">{t("stats.filmed")}</div>
              <div className="text-cream font-display text-xl mt-1">{completedTours.length}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

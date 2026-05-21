import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { useTours } from "@/hooks/useTours";
import { cityImages } from "@/lib/data";
import { MapPin } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_app/cities")({
  head: () => ({
    meta: [
      { title: "Cities — BremondWalks" },
      { name: "description", content: "European cities filmed and on the horizon." },
    ],
  }),
  component: Cities,
});

function Cities() {
  const { data, isLoading } = useTours();
  const { t } = useT();
  const all = data?.all ?? [];

  const grouped = Array.from(
    all.reduce((m, t) => {
      const arr = m.get(t.city) ?? [];
      arr.push(t);
      m.set(t.city, arr);
      return m;
    }, new Map<string, typeof all>()),
  );

  return (
    <div>
      <PageHeader
        eyebrow={t("cities.eyebrow")}
        title={t("cities.title")}
        subtitle={t("cities.sub")}
      />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t("cities.loading")}</p>
      ) : grouped.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("cities.empty")}</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
          {grouped.map(([city, tours]) => {
            const img = cityImages[city] ?? tours[0]?.thumbnail;
            const country = tours[0]?.country;
            const completed = tours.filter((t) => t.status === "Completed").length;
            return (
              <div
                key={city}
                className="group relative overflow-hidden rounded-2xl glass aspect-[4/5] hover:-translate-y-1 transition-all duration-500"
              >
                {img && (
                  <img
                    src={img}
                    alt={city}
                    loading="lazy"
                    width={1280}
                    height={768}
                    className="absolute inset-0 h-full w-full object-cover group-hover:scale-110 transition-transform duration-[1.4s]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="absolute inset-0 p-5 flex flex-col justify-end">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.3em] text-primary/90">
                    <MapPin className="h-3 w-3" />
                    {country}
                  </div>
                  <h3 className="font-display text-3xl text-cream mt-1">{city}</h3>
                  <div className="text-xs text-muted-foreground mt-1">
                    {completed} {t("cities.filmed")} · {tours.length - completed} {t("cities.planned")}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

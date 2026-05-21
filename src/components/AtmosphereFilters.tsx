import { useMemo } from "react";
import { Filter, X } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";

export type TourFilterValue = {
  atmosphere: string | null;
  country: string | null;
  city: string | null;
  status: "all" | "Completed" | "Planned";
  duration: "any" | "short" | "medium" | "long";
};

export const DEFAULT_FILTER: TourFilterValue = {
  atmosphere: null,
  country: null,
  city: null,
  status: "all",
  duration: "any",
};

type SourceTour = {
  city: string;
  country: string;
  status: string;
  durationMin?: number;
  atmosphereTags?: string[];
};

type Props<T extends SourceTour> = {
  tours: T[];
  value: TourFilterValue;
  onChange: (v: TourFilterValue) => void;
  showStatus?: boolean;
  /**
   * Optional override for atmosphere tag suggestions. If omitted, tags are
   * derived from `tours` only — no presets, no hardcoded list.
   */
  availableTags?: string[];
};

export function AtmosphereFilters<T extends SourceTour>({
  tours,
  value,
  onChange,
  showStatus = true,
  availableTags,
}: Props<T>) {
  const { t } = useT();
  const countries = useMemo(
    () => Array.from(new Set(tours.map((t) => t.country))).sort(),
    [tours],
  );
  const cities = useMemo(
    () =>
      Array.from(
        new Set(
          tours
            .filter((t) => !value.country || t.country === value.country)
            .map((t) => t.city),
        ),
      ).sort(),
    [tours, value.country],
  );
  const atmospheres = useMemo(() => {
    if (availableTags) return Array.from(new Set(availableTags)).sort();
    const fromData = new Set<string>();
    tours.forEach((tour) =>
      tour.atmosphereTags?.forEach((tag) => fromData.add(tag)),
    );
    return Array.from(fromData).sort();
  }, [tours, availableTags]);

  const hasActive =
    value.atmosphere ||
    value.country ||
    value.city ||
    value.status !== "all" ||
    value.duration !== "any";

  const set = (patch: Partial<TourFilterValue>) =>
    onChange({ ...value, ...patch });

  return (
    <div className="glass rounded-2xl p-4 md:p-5 space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          <Filter className="h-3 w-3" /> {t("filters.title")}
        </div>
        {hasActive && (
          <button
            onClick={() => onChange(DEFAULT_FILTER)}
            className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-primary hover:text-primary/80 transition-colors"
          >
            <X className="h-3 w-3" /> {t("filters.reset")}
          </button>
        )}
      </div>

      {atmospheres.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {atmospheres.map((tag) => {
            const active = value.atmosphere === tag;
            return (
              <button
                key={tag}
                onClick={() => set({ atmosphere: active ? null : tag })}
                className={`text-[10px] uppercase tracking-[0.2em] rounded-full px-3 py-1.5 border transition-all ${
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-[0_0_18px_oklch(0.72_0.18_50/0.5)]"
                    : "border-cream/15 bg-cream/5 text-cream/70 hover:border-primary/40 hover:text-cream"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
        <select
          value={value.country ?? ""}
          onChange={(e) =>
            set({ country: e.target.value || null, city: null })
          }
          className="bg-navy/40 border border-border/60 rounded-lg px-3 py-2 text-cream outline-none focus:border-primary/60"
        >
          <option value="">{t("filters.allCountries")}</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={value.city ?? ""}
          onChange={(e) => set({ city: e.target.value || null })}
          className="bg-navy/40 border border-border/60 rounded-lg px-3 py-2 text-cream outline-none focus:border-primary/60"
        >
          <option value="">{t("filters.allCities")}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {showStatus && (
          <select
            value={value.status}
            onChange={(e) =>
              set({ status: e.target.value as TourFilterValue["status"] })
            }
            className="bg-navy/40 border border-border/60 rounded-lg px-3 py-2 text-cream outline-none focus:border-primary/60"
          >
            <option value="all">{t("filters.allStatus")}</option>
            <option value="Completed">{t("add.statusCompleted")}</option>
            <option value="Planned">{t("add.statusPlanned")}</option>
          </select>
        )}
        <select
          value={value.duration}
          onChange={(e) =>
            set({ duration: e.target.value as TourFilterValue["duration"] })
          }
          className="bg-navy/40 border border-border/60 rounded-lg px-3 py-2 text-cream outline-none focus:border-primary/60"
        >
          <option value="any">{t("filters.anyLength")}</option>
          <option value="short">{t("filters.short")}</option>
          <option value="medium">{t("filters.medium")}</option>
          <option value="long">{t("filters.long")}</option>
        </select>
      </div>
    </div>
  );
}

export function applyTourFilter<T extends SourceTour>(
  tours: T[],
  f: TourFilterValue,
): T[] {
  return tours.filter((t) => {
    if (f.country && t.country !== f.country) return false;
    if (f.city && t.city !== f.city) return false;
    if (f.status !== "all" && t.status !== f.status) return false;
    if (f.atmosphere) {
      if (!t.atmosphereTags?.includes(f.atmosphere)) return false;
    }
    if (f.duration !== "any") {
      const d = t.durationMin ?? 0;
      if (f.duration === "short" && d >= 30) return false;
      if (f.duration === "medium" && (d < 30 || d > 60)) return false;
      if (f.duration === "long" && d <= 60) return false;
    }
    return true;
  });
}

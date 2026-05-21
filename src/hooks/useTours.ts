import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cityImages } from "@/lib/data";
import prague from "@/assets/prague.jpg";

export type DBTour = {
  id: string;
  title: string;
  city: string;
  country: string;
  tour_date: string;
  status: "Planned" | "Completed" | string;
  notes: string | null;
  thumbnail_url: string | null;
  weather: string | null;
  weather_icon: string | null;
  youtube_url: string | null;
  distance_km: number | null;
  duration_min: number | null;
  filming_tip_id?: string | null;
  custom_filming_tip?: string | null;
  filming_tip?: {
    id: string;
    title: string;
    description: string;
    category: string | null;
  } | null;
};

export type TourStatus = "Planned" | "Completed" | "Pending Details";

export type FilmingTipRef = {
  id: string;
  title: string;
  description: string;
  category?: string | null;
};

export type Tour = {
  id: string;
  title: string;
  city: string;
  country: string;
  date: string;
  status: TourStatus;
  notes: string;
  thumbnail: string;
  weather?: string;
  weatherIcon?: "cloud" | "moon" | "snow" | "rain";
  youtube?: string;
  distanceKm?: number;
  durationMin?: number;
  steps?: number;
  atmosphereTags?: string[];
  filmingTipId?: string | null;
  customFilmingTip?: string | null;
  filmingTip?: FilmingTipRef | null;
};

export function resolveThumb(city: string, url?: string | null): string {
  if (url && url.startsWith("http")) return url;
  return cityImages[city] ?? prague;
}

function mapTour(t: DBTour): Tour {
  const anyT = t as DBTour & { steps?: number | null; atmosphere_tags?: string[] | null };
  return {
    id: t.id,
    title: t.title,
    city: t.city,
    country: t.country,
    date: t.tour_date,
    status: (t.status as TourStatus) ?? "Planned",
    notes: t.notes ?? "",
    thumbnail: resolveThumb(t.city, t.thumbnail_url),
    weather: t.weather ?? undefined,
    weatherIcon: (t.weather_icon as Tour["weatherIcon"]) ?? undefined,
    youtube: t.youtube_url ?? undefined,
    distanceKm: t.distance_km ?? undefined,
    durationMin: t.duration_min ?? undefined,
    steps: anyT.steps ?? undefined,
    atmosphereTags: anyT.atmosphere_tags ?? undefined,
    filmingTipId: t.filming_tip_id ?? null,
    customFilmingTip: t.custom_filming_tip ?? null,
    filmingTip: t.filming_tip ?? null,
  };
}

export function useTours() {
  return useQuery({
    queryKey: ["tours"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tours")
        .select("*, filming_tip:filming_tips(id, title, description, category)")
        .order("tour_date", { ascending: false });
      if (error) throw error;
      const tours = (data as unknown as DBTour[]).map(mapTour);
      return {
        all: tours,
        upcoming: tours
          .filter((t) => t.status === "Planned")
          .sort((a, b) => a.date.localeCompare(b.date)),
        completed: tours
          .filter((t) => t.status === "Completed")
          .sort((a, b) => b.date.localeCompare(a.date)),
        pending: tours
          .filter((t) => t.status === "Pending Details")
          .sort((a, b) => b.date.localeCompare(a.date)),
      };
    },
  });
}


import prague from "@/assets/prague.jpg";
import paris from "@/assets/paris.jpg";
import rome from "@/assets/rome.jpg";
import vienna from "@/assets/vienna.jpg";
import amsterdam from "@/assets/amsterdam.jpg";
import budapest from "@/assets/budapest.jpg";

export const cityImages: Record<string, string> = {
  Prague: prague,
  Paris: paris,
  Rome: rome,
  Vienna: vienna,
  Amsterdam: amsterdam,
  Budapest: budapest,
};

export type Tour = {
  id: string;
  title: string;
  date: string;
  city: string;
  country: string;
  status: "Planned" | "Completed" | "Pending Details";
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
  filmingTip?: {
    id: string;
    title: string;
    description: string;
    category?: string | null;
  } | null;
};


export const upcomingTours: Tour[] = [
  {
    id: "u1",
    title: "Lisbon Tram Lines at Dusk",
    date: "2026-06-04",
    city: "Lisbon",
    country: "Portugal",
    status: "Planned",
    notes: "Alfama hills, golden hour, tram 28 route through tiled facades.",
    thumbnail: rome,
    weather: "21°  Clear",
    weatherIcon: "moon",
  },
  {
    id: "u2",
    title: "Copenhagen Canal Mirrors",
    date: "2026-06-18",
    city: "Copenhagen",
    country: "Denmark",
    status: "Planned",
    notes: "Nyhavn after midnight — long reflections, Scandinavian quiet.",
    thumbnail: amsterdam,
    weather: "14°  Cloudy",
    weatherIcon: "cloud",
  },
  {
    id: "u3",
    title: "Florence Lantern Walk",
    date: "2026-07-02",
    city: "Florence",
    country: "Italy",
    status: "Planned",
    notes: "Ponte Vecchio to Piazzale Michelangelo before sunrise.",
    thumbnail: vienna,
    weather: "26°  Mild",
    weatherIcon: "moon",
  },
];

export const completedTours: Tour[] = [
  {
    id: "c1",
    title: "Prague Bridges After Midnight",
    date: "2026-05-02",
    city: "Prague",
    country: "Czechia",
    status: "Completed",
    notes: "Charles Bridge to Old Town Square. Quiet, mist on the Vltava.",
    thumbnail: prague,
    youtube: "https://youtube.com/watch?v=demo1",
    distanceKm: 6.8,
    durationMin: 92,
  },
  {
    id: "c2",
    title: "Paris in the Rain",
    date: "2026-04-18",
    city: "Paris",
    country: "France",
    status: "Completed",
    notes: "Trocadéro down to the Seine — wet cobblestones, soft amber light.",
    thumbnail: paris,
    youtube: "https://youtube.com/watch?v=demo2",
    distanceKm: 7.4,
    durationMin: 104,
  },
  {
    id: "c3",
    title: "Vienna Ringstraße",
    date: "2026-03-29",
    city: "Vienna",
    country: "Austria",
    status: "Completed",
    notes: "Imperial arcades, late opera crowd, gentle snowfall.",
    thumbnail: vienna,
    youtube: "https://youtube.com/watch?v=demo3",
    distanceKm: 5.9,
    durationMin: 81,
  },
  {
    id: "c4",
    title: "Budapest Danube Glow",
    date: "2026-03-10",
    city: "Budapest",
    country: "Hungary",
    status: "Completed",
    notes: "Parliament lit in amber, Chain Bridge, Buda hills in fog.",
    thumbnail: budapest,
    youtube: "https://youtube.com/watch?v=demo4",
    distanceKm: 8.2,
    durationMin: 118,
  },
  {
    id: "c5",
    title: "Rome Lantern Alleys",
    date: "2026-02-22",
    city: "Rome",
    country: "Italy",
    status: "Completed",
    notes: "Trastevere into the Pantheon — empty streets, gold lanterns.",
    thumbnail: rome,
    youtube: "https://youtube.com/watch?v=demo5",
    distanceKm: 6.1,
    durationMin: 88,
  },
  {
    id: "c6",
    title: "Amsterdam Canal Reflections",
    date: "2026-02-08",
    city: "Amsterdam",
    country: "Netherlands",
    status: "Completed",
    notes: "Jordaan district — quiet bridges and reflecting water.",
    thumbnail: amsterdam,
    youtube: "https://youtube.com/watch?v=demo6",
    distanceKm: 7.0,
    durationMin: 96,
  },
];

export const allTours = [...upcomingTours, ...completedTours];

export const stats = {
  upcoming: upcomingTours.length,
  completed: completedTours.length,
  cities: new Set(allTours.map((t) => t.city)).size,
  countries: new Set(allTours.map((t) => t.country)).size,
  walkingHours: Math.round(
    completedTours.reduce((s, t) => s + (t.durationMin ?? 0), 0) / 60,
  ),
  uploadedVideos: completedTours.filter((t) => t.youtube).length,
  totalKm: completedTours.reduce((s, t) => s + (t.distanceKm ?? 0), 0),
  nextDestination: upcomingTours[0],
};

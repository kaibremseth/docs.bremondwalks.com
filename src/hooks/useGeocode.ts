import { useQueries } from "@tanstack/react-query";

export type GeoPoint = { lat: number; lon: number };

async function geocode(city: string, country: string): Promise<GeoPoint | null> {
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city,
    )}&count=5&language=en&format=json`,
  );
  if (!res.ok) return null;
  const data = await res.json();
  const results: Array<{ latitude: number; longitude: number; country?: string }> =
    data?.results ?? [];
  if (!results.length) return null;
  const match =
    results.find((r) => r.country?.toLowerCase() === country.toLowerCase()) ?? results[0];
  return { lat: match.latitude, lon: match.longitude };
}

/** Project lat/lon to the statistics map's 100x60 SVG viewBox (Europe focused). */
export function projectEurope(p: GeoPoint): { x: number; y: number } {
  // Lon ~ -15..35, Lat ~ 35..70
  const x = ((p.lon + 15) / 50) * 100;
  const y = ((70 - p.lat) / 35) * 60;
  return { x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(58, y)) };
}

export function useCityCoords(places: Array<{ city: string; country: string }>) {
  const unique = Array.from(
    new Map(places.map((p) => [`${p.city}|${p.country}`, p])).values(),
  );
  const queries = useQueries({
    queries: unique.map((p) => ({
      queryKey: ["geocode", p.city, p.country],
      queryFn: () => geocode(p.city, p.country),
      staleTime: 1000 * 60 * 60 * 24,
      retry: 1,
    })),
  });
  const map: Record<string, GeoPoint> = {};
  unique.forEach((p, i) => {
    const data = queries[i]?.data;
    if (data) map[`${p.city}|${p.country}`] = data;
  });
  return map;
}

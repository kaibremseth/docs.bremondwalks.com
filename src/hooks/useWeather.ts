import { useQuery } from "@tanstack/react-query";

export type WeatherResult =
  | {
      status: "ok";
      tempMax: number;
      tempMin: number;
      condition: string;
      icon: "sun" | "cloud" | "rain" | "snow" | "storm" | "fog";
      windKmh: number;
      precipitationChance: number | null;
      date: string;
    }
  | { status: "too_far" }
  | { status: "not_found" };

type WeatherIconKind = "sun" | "cloud" | "rain" | "snow" | "storm" | "fog";

const WMO: Record<number, { label: string; icon: WeatherIconKind }> = {
  0: { label: "Clear sky", icon: "sun" },
  1: { label: "Mainly clear", icon: "sun" },
  2: { label: "Partly cloudy", icon: "cloud" },
  3: { label: "Overcast", icon: "cloud" },
  45: { label: "Fog", icon: "fog" },
  48: { label: "Rime fog", icon: "fog" },
  51: { label: "Light drizzle", icon: "rain" },
  53: { label: "Drizzle", icon: "rain" },
  55: { label: "Heavy drizzle", icon: "rain" },
  61: { label: "Light rain", icon: "rain" },
  63: { label: "Rain", icon: "rain" },
  65: { label: "Heavy rain", icon: "rain" },
  71: { label: "Light snow", icon: "snow" },
  73: { label: "Snow", icon: "snow" },
  75: { label: "Heavy snow", icon: "snow" },
  77: { label: "Snow grains", icon: "snow" },
  80: { label: "Rain showers", icon: "rain" },
  81: { label: "Rain showers", icon: "rain" },
  82: { label: "Violent showers", icon: "rain" },
  85: { label: "Snow showers", icon: "snow" },
  86: { label: "Snow showers", icon: "snow" },
  95: { label: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm w/ hail", icon: "storm" },
  99: { label: "Thunderstorm w/ hail", icon: "storm" },
};

async function fetchWeather(city: string, country: string, date: string): Promise<WeatherResult> {
  // Geocode
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city,
    )}&count=5&language=en&format=json`,
  );
  if (!geoRes.ok) return { status: "not_found" };
  const geo = await geoRes.json();
  const results: Array<{ latitude: number; longitude: number; country?: string }> = geo?.results ?? [];
  if (!results.length) return { status: "not_found" };
  const match =
    results.find((r) => r.country?.toLowerCase() === country.toLowerCase()) ?? results[0];

  // Check date range — Open-Meteo daily forecast supports up to ~16 days ahead
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  const diffDays = Math.floor((target.getTime() - today.getTime()) / 86400000);
  if (diffDays > 15) return { status: "too_far" };
  if (diffDays < 0) return { status: "too_far" };

  const fcRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${match.latitude}&longitude=${match.longitude}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max` +
      `&start_date=${date}&end_date=${date}&timezone=auto`,
  );
  if (!fcRes.ok) return { status: "too_far" };
  const fc = await fcRes.json();
  const d = fc?.daily;
  if (!d || !d.time?.length) return { status: "too_far" };

  const code: number = d.weather_code[0];
  const info = WMO[code] ?? { label: "Unknown", icon: "cloud" as const };
  return {
    status: "ok",
    tempMax: Math.round(d.temperature_2m_max[0]),
    tempMin: Math.round(d.temperature_2m_min[0]),
    condition: info.label,
    icon: info.icon,
    windKmh: Math.round(d.wind_speed_10m_max[0]),
    precipitationChance: d.precipitation_probability_max?.[0] ?? null,
    date: d.time[0],
  };
}

export function useWeather(city: string, country: string, date: string, enabled = true) {
  return useQuery({
    queryKey: ["weather", city, country, date],
    queryFn: () => fetchWeather(city, country, date),
    enabled: enabled && !!city && !!country && !!date,
    staleTime: 1000 * 60 * 30, // 30 min
    retry: 1,
  });
}

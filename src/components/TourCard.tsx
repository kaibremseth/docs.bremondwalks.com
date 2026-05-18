import type { Tour } from "@/lib/data";
import { MapPin, Calendar, Cloud, Moon, Play, Footprints, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function WeatherIcon({ kind }: { kind?: Tour["weatherIcon"] }) {
  if (kind === "cloud") return <Cloud className="h-3.5 w-3.5" />;
  return <Moon className="h-3.5 w-3.5" />;
}

export function TourCard({ tour }: { tour: Tour }) {
  const completed = tour.status === "Completed";
  return (
    <article className="group relative overflow-hidden rounded-2xl glass hover:border-primary/40 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_60px_-20px_oklch(0.72_0.18_50/0.4)]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={tour.thumbnail}
          alt={`${tour.city}, ${tour.country}`}
          loading="lazy"
          width={1280}
          height={768}
          className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />

        {/* Status pill */}
        <div className="absolute top-3 left-3">
          <Badge
            variant="outline"
            className={
              completed
                ? "border-cream/30 bg-ink/60 backdrop-blur text-cream text-[10px] uppercase tracking-[0.2em]"
                : "border-primary/50 bg-primary/15 backdrop-blur text-primary text-[10px] uppercase tracking-[0.2em]"
            }
          >
            <span
              className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${
                completed ? "bg-cream" : "bg-primary shadow-[0_0_8px_var(--ember)]"
              }`}
            />
            {tour.status}
          </Badge>
        </div>

        {/* Map / weather */}
        <div className="absolute top-3 right-3 flex gap-2">
          {!completed && tour.weather && (
            <div className="glass-strong rounded-full px-2.5 py-1 text-[10px] flex items-center gap-1.5 text-cream/90">
              <WeatherIcon kind={tour.weatherIcon} />
              {tour.weather}
            </div>
          )}
          {completed && tour.youtube && (
            <a
              href={tour.youtube}
              target="_blank"
              rel="noreferrer"
              className="glass-strong rounded-full h-8 w-8 grid place-items-center text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
              aria-label="Watch on YouTube"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
            </a>
          )}
        </div>

        {/* City title on image */}
        <div className="absolute bottom-3 left-4 right-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-cream/70">
            <MapPin className="h-3 w-3" />
            {tour.city}, {tour.country}
          </div>
          <h3 className="font-display text-xl text-cream leading-tight mt-0.5">
            {tour.title}
          </h3>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3 w-3" />
            {new Date(tour.date).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
          {completed && (
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Footprints className="h-3 w-3" /> {tour.distanceKm} km
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {tour.durationMin}m
              </span>
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground/90 leading-relaxed line-clamp-2">
          {tour.notes}
        </p>

        {!completed && (
          <div className="rounded-lg border border-border/60 bg-navy/40 p-2.5 flex items-center gap-2">
            <div className="relative h-12 w-16 rounded-md overflow-hidden border border-border/60 shrink-0">
              {/* mini map preview */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,oklch(0.72_0.18_50/0.4),transparent_50%),linear-gradient(135deg,oklch(0.22_0.04_255),oklch(0.16_0.03_255))]" />
              <svg
                viewBox="0 0 64 48"
                className="absolute inset-0 h-full w-full opacity-60"
              >
                <path
                  d="M2 30 Q 16 10 32 24 T 62 18"
                  stroke="oklch(0.72 0.18 50)"
                  strokeWidth="1"
                  fill="none"
                  strokeDasharray="2 2"
                />
                <circle cx="32" cy="24" r="2" fill="oklch(0.72 0.18 50)" />
              </svg>
            </div>
            <div className="text-[10px] text-muted-foreground leading-tight">
              <div className="uppercase tracking-[0.2em] text-cream/70">
                Route preview
              </div>
              <div>{tour.city} centre · scouted</div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

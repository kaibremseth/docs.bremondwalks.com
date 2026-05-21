import { Link } from "@tanstack/react-router";
import type { Tour } from "@/lib/data";
import { Play, MapPin, Footprints, Clock, Sparkles, ArrowUpRight, Compass } from "lucide-react";

export function FeaturedLatestWalk({ tour }: { tour?: Tour }) {
  if (!tour) {
    return (
      <section className="relative overflow-hidden rounded-3xl glass-strong p-10 md:p-14 text-center animate-fade-up">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.72_0.18_50/0.18),transparent_60%)]" />
        <div className="relative mx-auto max-w-md space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/15 border border-primary/30 grid place-items-center text-primary">
            <Compass className="h-5 w-5" />
          </div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-primary/90">
            Featured Walk
          </div>
          <h2 className="font-display text-3xl text-cream">
            Your first walk awaits
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Once a tour is marked completed, it will live here — cinematic, glowing, and ready to share.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-3xl glass-strong group animate-fade-up">
      <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

      <div className="grid lg:grid-cols-5 gap-0">
        <div className="relative lg:col-span-3 aspect-[16/10] lg:aspect-auto overflow-hidden">
          <img
            src={tour.thumbnail}
            alt={`${tour.city}, ${tour.country}`}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-ink/30 lg:to-ink" />
          <div className="absolute top-4 left-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-primary glass-strong rounded-full px-3 py-1.5">
            <Sparkles className="h-3 w-3" />
            Latest walk
          </div>
        </div>

        <div className="relative lg:col-span-2 p-6 md:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-cream/60">
            <MapPin className="h-3 w-3" />
            {tour.city}, {tour.country}
          </div>
          <h2 className="font-display text-4xl md:text-5xl text-cream leading-[1.05] mt-3 text-ember-glow">
            {tour.title}
          </h2>

          {tour.atmosphereTags && tour.atmosphereTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {tour.atmosphereTags.slice(0, 5).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] uppercase tracking-[0.2em] rounded-full border border-primary/30 bg-primary/10 text-primary px-2.5 py-1"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {tour.notes && (
            <p className="mt-4 text-sm text-cream/70 leading-relaxed line-clamp-3">
              {tour.notes}
            </p>
          )}

          <div className="mt-5 flex items-center gap-4 text-xs text-muted-foreground">
            {tour.distanceKm != null && (
              <span className="flex items-center gap-1.5">
                <Footprints className="h-3.5 w-3.5 text-primary" />
                {tour.distanceKm} km
              </span>
            )}
            {tour.durationMin != null && (
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {tour.durationMin}m
              </span>
            )}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            {tour.youtube ? (
              <a
                href={tour.youtube}
                target="_blank"
                rel="noreferrer"
                className="group/btn inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.6)] transition-all"
              >
                <Play className="h-4 w-4 fill-current" />
                Watch in 4K
                <ArrowUpRight className="h-3.5 w-3.5 -mr-1 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
              </a>
            ) : (
              <Link
                to="/completed"
                className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.5)] transition-all"
              >
                Open walk <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

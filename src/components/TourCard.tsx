import { useState } from "react";
import type { Tour } from "@/lib/data";
import { useT } from "@/i18n/LanguageProvider";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/useAuth";
import { useDeleteTour } from "@/hooks/useDeleteTour";
import { useWeather } from "@/hooks/useWeather";
import type { TourStatus } from "@/hooks/useTours";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Calendar,
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
  Droplets,
  Play,
  Footprints,
  Clock,
  Trash2,
  Pencil,
  Lightbulb,
  Loader2,

} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function WeatherGlyph({ kind, className }: { kind: string; className?: string }) {
  const cls = className ?? "h-3.5 w-3.5";
  switch (kind) {
    case "sun":
      return <Sun className={cls} />;
    case "rain":
      return <CloudRain className={cls} />;
    case "snow":
      return <CloudSnow className={cls} />;
    case "storm":
      return <CloudLightning className={cls} />;
    case "fog":
      return <CloudFog className={cls} />;
    default:
      return <Cloud className={cls} />;
  }
}

function TourWeather({ tour }: { tour: Tour }) {
  const { data, isLoading, isError } = useWeather(tour.city, tour.country, tour.date);

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border/60 bg-navy/40 p-2.5 text-[10px] text-muted-foreground animate-pulse">
        Loading weather…
      </div>
    );
  }
  if (isError || !data) {
    return (
      <div className="rounded-lg border border-border/60 bg-navy/40 p-2.5 text-[10px] text-muted-foreground">
        Weather forecast not available yet.
      </div>
    );
  }
  if (data.status === "too_far") {
    return (
      <div className="rounded-lg border border-border/60 bg-navy/40 p-2.5 text-[10px] text-muted-foreground">
        Weather forecast not available yet.
      </div>
    );
  }
  if (data.status === "not_found") {
    return (
      <div className="rounded-lg border border-border/60 bg-navy/40 p-2.5 text-[10px] text-muted-foreground">
        Weather location not found.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border/60 bg-navy/40 p-2.5 space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-cream/90">
          <WeatherGlyph kind={data.icon} className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">
            {data.tempMax}° / {data.tempMin}°
          </span>
          <span className="text-[10px] uppercase tracking-[0.15em] text-cream/60">
            {data.condition}
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground">
          {new Date(data.date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
          })}
        </span>
      </div>
      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Wind className="h-3 w-3" /> {data.windKmh} km/h
        </span>
        {data.precipitationChance !== null && (
          <span className="flex items-center gap-1">
            <Droplets className="h-3 w-3" /> {data.precipitationChance}%
          </span>
        )}
      </div>
    </div>
  );
}

function TourFilmingTip({ tour }: { tour: Tour }) {
  const { t } = useT();
  const custom = tour.customFilmingTip?.trim();
  const linked = tour.filmingTip;
  if (!custom && !linked) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 bg-navy/30 p-2.5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-1.5">
        <Lightbulb className="h-3 w-3" /> {t("tips.noTipYet")}
      </div>
    );
  }
  const title = custom ? t("tips.label") : linked!.title;
  const body = custom ?? linked!.description;
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-2.5 space-y-1">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-primary">
        <Lightbulb className="h-3 w-3" /> {title}
      </div>
      <p className="text-[11px] text-cream/80 leading-relaxed line-clamp-3">{body}</p>
    </div>
  );
}


export function TourCard({
  tour,
  onStatusChange,
  statusChanging,
}: {
  tour: Tour;
  onStatusChange?: (id: string, status: TourStatus) => void;
  statusChanging?: boolean;
}) {
  const completed = tour.status === "Completed";
  const pending = tour.status === "Pending Details";
  const { isAdmin, isAdminLoading, user } = useAuth();
  const { mutate: deleteTour, isPending } = useDeleteTour();
  const [open, setOpen] = useState(false);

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
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge
            variant="outline"
            className={
              pending
                ? "border-amber-400/60 bg-amber-500/15 backdrop-blur text-amber-200 text-[10px] uppercase tracking-[0.2em]"
                : completed
                ? "border-cream/30 bg-ink/60 backdrop-blur text-cream text-[10px] uppercase tracking-[0.2em]"
                : "border-primary/50 bg-primary/15 backdrop-blur text-primary text-[10px] uppercase tracking-[0.2em]"
            }
          >
            <span
              className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${
                pending
                  ? "bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.7)]"
                  : completed
                  ? "bg-cream"
                  : "bg-primary shadow-[0_0_8px_var(--ember)]"
              }`}
            />
            {pending ? "Needs Details" : tour.status}
          </Badge>
        </div>

        {/* Map / weather + admin delete */}
        <div className="absolute top-3 right-3 flex gap-2">
          {/* live weather pill rendered inline below for planned tours */}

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
          {user && isAdminLoading && (
            <div
              className="glass-strong rounded-full h-8 w-8 animate-pulse border border-primary/30"
              aria-label="Laster adminverktøy"
            />
          )}
          {isAdmin && !isAdminLoading && pending && (
            <Link
              to="/edit/$id"
              params={{ id: tour.id }}
              className="glass-strong rounded-full h-8 px-3 grid place-items-center gap-1.5 text-amber-200 hover:bg-amber-500/20 transition-colors text-[10px] uppercase tracking-[0.15em] inline-flex"
              aria-label="Fill in tour details"
            >
              <Pencil className="h-3 w-3" />
              Complete
            </Link>
          )}
          {isAdmin && !isAdminLoading && !pending && (
            <Link
              to="/edit/$id"
              params={{ id: tour.id }}
              className="glass-strong rounded-full h-8 w-8 grid place-items-center text-cream/80 hover:bg-primary/20 hover:text-primary transition-colors"
              aria-label="Edit tour"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Link>
          )}
          {isAdmin && !isAdminLoading && onStatusChange && (
            <Select
              value={tour.status}
              onValueChange={(v) => onStatusChange(tour.id, v as TourStatus)}
              disabled={statusChanging}
            >
              <SelectTrigger
                aria-label="Change status"
                className="glass-strong rounded-full h-8 w-auto min-w-0 px-3 border-0 text-[10px] uppercase tracking-[0.15em] text-cream/80 hover:text-primary transition-colors gap-1.5 [&>svg]:opacity-70"
              >
                {statusChanging ? (
                  <Loader2 className="h-3 w-3 animate-spin text-primary" />
                ) : (
                  <SelectValue />
                )}
              </SelectTrigger>
              <SelectContent className="glass-strong border-border/60 bg-ink/95 text-cream">
                <SelectItem value="Planned">Planned</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Pending Details">Pending Details</SelectItem>
              </SelectContent>
            </Select>
          )}
          {isAdmin && !isAdminLoading && (
            <AlertDialog open={open} onOpenChange={setOpen}>
              <AlertDialogTrigger asChild>
                <button
                  className="glass-strong rounded-full h-8 w-8 grid place-items-center text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
                  aria-label="Slett tur"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent className="glass-strong border-border/60 bg-ink/95 text-cream">
                <AlertDialogHeader>
                  <AlertDialogTitle>Slett tur</AlertDialogTitle>
                  <AlertDialogDescription className="text-cream/70">
                    Er du sikker på at du vil slette <strong>{tour.title}</strong> ({tour.city})? Dette kan ikke angres.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-transparent border-cream/20 text-cream hover:bg-cream/10">
                    Avbryt
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteTour({ id: tour.id, title: tour.title, city: tour.city })}
                    disabled={isPending}
                    className="bg-red-500/80 text-white hover:bg-red-500 border-none"
                  >
                    {isPending ? "Sletter…" : "Slett"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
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
              {tour.distanceKm != null && (
                <span className="flex items-center gap-1">
                  <Footprints className="h-3 w-3" /> {tour.distanceKm} km
                </span>
              )}
              {tour.durationMin != null && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {tour.durationMin}m
                </span>
              )}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground/90 leading-relaxed line-clamp-2">
          {tour.notes}
        </p>

        {completed && !tour.youtube && (
          <div className="rounded-lg border border-border/60 bg-navy/40 p-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-1.5">
            <Play className="h-3 w-3" /> Video pending
          </div>
        )}

        {!completed && <TourWeather tour={tour} />}

        {!completed && <TourFilmingTip tour={tour} />}

      </div>

    </article>
  );
}

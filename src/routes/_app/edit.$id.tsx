import { createFileRoute, useNavigate, useParams, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Youtube,
  MapPin,
  Calendar,
  Footprints,
  Clock,
  Lock,
  AlertTriangle,
  Tag,
  Activity,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { useTours, type TourStatus } from "@/hooks/useTours";
import { ImageUpload } from "@/components/ImageUpload";
import { FilmingTipPicker } from "@/components/FilmingTipPicker";
import { AtmosphereTagPicker } from "@/components/AtmosphereTagPicker";
import { useServerFn } from "@tanstack/react-start";
import { completeTourDetails, updateTour } from "@/lib/tours.functions";
import { notifyTourEvent } from "@/lib/discord.functions";

export const Route = createFileRoute("/_app/edit/$id")({
  head: () => ({
    meta: [{ title: "Edit Tour — BremondWalks" }],
  }),
  component: EditTourPage,
});

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground flex items-center gap-1.5">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </Label>
      {children}
    </div>
  );
}

function EditTourPage() {
  const { user, isAdmin, loading } = useAuth();
  const { id } = useParams({ from: "/_app/edit/$id" });
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data } = useTours();
  const complete = useServerFn(completeTourDetails);
  const update = useServerFn(updateTour);
  const notify = useServerFn(notifyTourEvent);
  const tour = useMemo(() => data?.all.find((t) => t.id === id), [data, id]);

  const [status, setStatus] = useState<TourStatus>("Planned");
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [filmingTipId, setFilmingTipId] = useState<string | null>(null);
  const [customFilmingTip, setCustomFilmingTip] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (tour) {
      setStatus(tour.status);
      setThumbnailUrl(tour.thumbnail.startsWith("http") ? tour.thumbnail : null);
      setTags(tour.atmosphereTags ?? []);
      setFilmingTipId(tour.filmingTipId ?? null);
      setCustomFilmingTip(tour.customFilmingTip ?? "");
    }
  }, [tour]);

  if (loading) return <div className="text-cream/60 text-sm">Loading…</div>;

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto glass-strong rounded-2xl p-8 text-center">
        <Lock className="h-6 w-6 text-primary mx-auto mb-4" />
        <h2 className="font-display text-2xl text-cream mb-2">Admin only</h2>
        <Link to="/auth" className="text-primary text-sm hover:underline">Sign in</Link>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="max-w-md mx-auto glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
        Tour not found.
        <div className="mt-4">
          <Link to="/completed" className="text-primary hover:underline">Back to archive</Link>
        </div>
      </div>
    );
  }

  const wasPending = tour.status === "Pending Details";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!tour) return;
    const f = new FormData(e.currentTarget);
    const cleanTags = tags.map((s) => s.trim()).filter(Boolean).slice(0, 20);
    const payload = {
      id: tour.id,
      title: String(f.get("title") ?? tour.title),
      city: String(f.get("city") ?? ""),
      country: String(f.get("country") ?? ""),
      tour_date: String(f.get("date") ?? tour.date),
      notes: String(f.get("notes") ?? "") || null,
      distance_km: f.get("distance") ? Number(f.get("distance")) : null,
      duration_min: f.get("duration") ? Number(f.get("duration")) : null,
      steps: f.get("steps") ? Number(f.get("steps")) : null,
      atmosphere_tags: cleanTags,
      thumbnail_url: thumbnailUrl,
      youtube_url: String(f.get("youtube") ?? "") || tour.youtube || null,
      filming_tip_id: filmingTipId,
      custom_filming_tip: customFilmingTip.trim() ? customFilmingTip.trim() : null,
    };

    setBusy(true);
    try {
      // If transitioning from Pending Details → Completed, run the completion flow.
      if (wasPending && status === "Completed") {
        await complete({ data: payload });
        notify({
          data: {
            kind: "completed",
            title: payload.title,
            city: payload.city,
            country: payload.country,
            date: payload.tour_date,
            notes: payload.notes,
            thumbnail: payload.thumbnail_url,
            youtube: payload.youtube_url,
            distance_km: payload.distance_km,
            duration_min: payload.duration_min,
          },
        }).catch(() => {});
        toast.success("Tour completed and added to statistics.");
      } else {
        await update({ data: { ...payload, status } });
        toast.success("Tour updated successfully");
      }
      qc.invalidateQueries({ queryKey: ["tours"] });
      navigate({
        to:
          status === "Completed"
            ? "/completed"
            : status === "Planned"
              ? "/upcoming"
              : "/",
      });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow={wasPending ? "Awaiting metadata" : "Edit"}
        title={wasPending ? "Complete the tour details" : "Edit tour"}
        subtitle={
          wasPending
            ? "Imported automatically from a YouTube upload. Fill in the missing pieces to update the map, archive and statistics."
            : "Update the metadata for this walking tour."
        }
      />

      {wasPending && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-5 py-3 text-amber-100">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <div className="text-sm">
            <Badge variant="outline" className="border-amber-400/60 text-amber-100 mr-2">
              Needs Details
            </Badge>
            City, country, distance and duration are required so this walk counts toward your real statistics.
          </div>
        </div>
      )}

      <form className="grid lg:grid-cols-3 gap-6 animate-fade-up" onSubmit={onSubmit}>
        <div className="lg:col-span-2 glass-strong rounded-2xl p-6 md:p-8 space-y-5">
          <Field label="Tour title">
            <Input
              name="title"
              required
              defaultValue={tour.title}
              className="bg-navy/40 border-border/60 h-11 text-cream"
            />
          </Field>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="Date" icon={Calendar}>
              <Input
                name="date"
                type="date"
                required
                defaultValue={tour.date}
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </Field>
            <Field label="Status">
              <Select value={status} onValueChange={(v) => setStatus(v as TourStatus)}>
                <SelectTrigger className="bg-navy/40 border-border/60 h-11 text-cream">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planned">Planned</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Pending Details">Pending Details</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="City" icon={MapPin}>
              <Input
                name="city"
                required
                defaultValue={tour.city === "—" ? "" : tour.city}
                placeholder="Prague"
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </Field>
            <Field label="Country">
              <Input
                name="country"
                required
                defaultValue={tour.country === "—" ? "" : tour.country}
                placeholder="Czechia"
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </Field>
          </div>

          <Field label="YouTube URL" icon={Youtube}>
            <Input
              name="youtube"
              defaultValue={tour.youtube ?? ""}
              placeholder="https://youtube.com/…"
              className="bg-navy/40 border-border/60 h-11 text-cream"
            />
          </Field>

          <div className="grid md:grid-cols-3 gap-5">
            <Field label="Distance (km)" icon={Footprints}>
              <Input
                name="distance"
                type="number"
                step="0.1"
                defaultValue={tour.distanceKm ?? ""}
                placeholder="6.8"
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </Field>
            <Field label="Duration (min)" icon={Clock}>
              <Input
                name="duration"
                type="number"
                defaultValue={tour.durationMin ?? ""}
                placeholder="92"
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </Field>
            <Field label="Steps" icon={Activity}>
              <Input
                name="steps"
                type="number"
                defaultValue={tour.steps ?? ""}
                placeholder="9 800"
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </Field>
          </div>

          <Field label="Atmosphere tags" icon={Tag}>
            <AtmosphereTagPicker value={tags} onChange={setTags} />
            <div className="text-[11px] text-muted-foreground">
              Pick from the shared library or add your own — powers Archive filters.
            </div>
          </Field>

          <Field label="Notes">
            <Textarea
              name="notes"
              rows={4}
              defaultValue={tour.notes}
              placeholder="Cinematic moments, route, weather feel…"
              className="bg-navy/40 border-border/60 text-cream resize-none"
            />
          </Field>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate({ to: "/" })}
              className="rounded-full px-5 py-2.5 text-sm text-cream/80 hover:text-cream transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.5)] transition-all disabled:opacity-60"
            >
              {busy
                ? "Saving…"
                : wasPending && status === "Completed"
                  ? "Mark as completed"
                  : "Save changes"}
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass rounded-2xl p-6">
            <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Thumbnail
            </Label>
            <div className="mt-3">
              <ImageUpload
                bucket="tour-thumbnails"
                value={thumbnailUrl}
                onChange={setThumbnailUrl}
                label="Upload thumbnail"
              />
            </div>
            <div className="text-[11px] text-muted-foreground mt-2 text-center">
              Falls back to the YouTube thumbnail if left empty.
            </div>
          </div>

          <FilmingTipPicker
            tipId={filmingTipId}
            custom={customFilmingTip}
            onChange={({ tipId, custom }) => {
              setFilmingTipId(tipId);
              setCustomFilmingTip(custom);
            }}
          />
        </div>
      </form>
    </div>
  );
}

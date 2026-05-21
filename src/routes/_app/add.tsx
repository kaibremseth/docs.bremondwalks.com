import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Youtube, MapPin, Calendar, Footprints, Clock, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useNotifications } from "@/hooks/useNotifications";
import { ImageUpload } from "@/components/ImageUpload";
import { useT } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_app/add")({
  head: () => ({
    meta: [
      { title: "Add Tour — BremondWalks" },
      { name: "description", content: "Plan or log a new walking tour." },
    ],
  }),
  component: AddTour,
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

function AddTour() {
  const { user, isAdmin, loading } = useAuth();
  const { t } = useT();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { addNotification } = useNotifications();
  const [status, setStatus] = useState<"Planned" | "Completed">("Planned");
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading) {
    return <div className="text-cream/60 text-sm">{t("common.loading")}</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto glass-strong rounded-2xl p-8 text-center">
        <Lock className="h-6 w-6 text-primary mx-auto mb-4" />
        <h2 className="font-display text-2xl text-cream mb-2">{t("add.signInRequired")}</h2>
        <p className="text-sm text-muted-foreground mb-6">{t("add.adminOnlyMsg")}</p>
        <Link
          to="/auth"
          className="inline-block rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium"
        >
          {t("add.goToLogin")}
        </Link>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto glass-strong rounded-2xl p-8 text-center">
        <Lock className="h-6 w-6 text-primary mx-auto mb-4" />
        <h2 className="font-display text-2xl text-cream mb-2">{t("add.adminOnly")}</h2>
        <p className="text-sm text-muted-foreground">{t("add.adminOnlyBody")}</p>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const title = String(f.get("title") ?? "");
    const city = String(f.get("city") ?? "");
    setBusy(true);
    try {
      const { error } = await supabase.from("tours").insert({
        title,
        city,
        country: String(f.get("country") ?? ""),
        tour_date: String(f.get("date") ?? ""),
        status,
        notes: String(f.get("notes") ?? "") || null,
        thumbnail_url: thumbnailUrl,
        youtube_url: status === "Completed" ? String(f.get("youtube") ?? "") || null : null,
        distance_km: status === "Completed" && f.get("distance") ? Number(f.get("distance")) : null,
        duration_min: status === "Completed" && f.get("duration") ? Number(f.get("duration")) : null,
      });
      if (error) throw error;
      toast.success(t("add.savedToast"));
      addNotification(
        status === "Completed"
          ? {
              kind: "tour_completed",
              title: t("add.notif.completedTitle"),
              body: t("add.notif.completedBody", { title, city }),
            }
          : {
              kind: "tour_added",
              title: t("add.notif.plannedTitle"),
              body: t("add.notif.plannedBody", { title, city }),
            },
      );
      qc.invalidateQueries({ queryKey: ["tours"] });
      navigate({ to: status === "Completed" ? "/completed" : "/upcoming" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="New entry"
        title="Add a tour"
        subtitle="Capture a planned walk or archive a completed one."
      />

      <form className="grid lg:grid-cols-3 gap-6 animate-fade-up" onSubmit={onSubmit}>
        <div className="lg:col-span-2 glass-strong rounded-2xl p-6 md:p-8 space-y-5">
          <Field label="Tour title">
            <Input name="title" required placeholder="e.g. Prague Bridges After Midnight"
              className="bg-navy/40 border-border/60 h-11 text-cream" />
          </Field>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="Date" icon={Calendar}>
              <Input name="date" type="date" required className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
            <Field label="Status">
              <Select value={status} onValueChange={(v) => setStatus(v as "Planned" | "Completed")}>
                <SelectTrigger className="bg-navy/40 border-border/60 h-11 text-cream">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planned">Planned</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="City" icon={MapPin}>
              <Input name="city" required placeholder="Prague" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
            <Field label="Country">
              <Input name="country" required placeholder="Czechia" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
          </div>

          <Field label="Notes">
            <Textarea name="notes" rows={4} placeholder="Route, atmosphere, what makes this walk special…"
              className="bg-navy/40 border-border/60 text-cream resize-none" />
          </Field>

          {status === "Completed" && (
            <div className="grid md:grid-cols-3 gap-5 pt-2 animate-fade-up">
              <Field label="YouTube link" icon={Youtube}>
                <Input name="youtube" placeholder="https://youtube.com/…"
                  className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
              <Field label="Distance (km)" icon={Footprints}>
                <Input name="distance" type="number" step="0.1" placeholder="6.8"
                  className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
              <Field label="Duration (min)" icon={Clock}>
                <Input name="duration" type="number" placeholder="92"
                  className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => navigate({ to: "/" })}
              className="rounded-full px-5 py-2.5 text-sm text-cream/80 hover:text-cream transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={busy}
              className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.5)] transition-all disabled:opacity-60">
              {busy ? "Lagrer…" : "Save tour"}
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
                label="Last opp egen thumbnail"
              />
            </div>
            <div className="text-[11px] text-muted-foreground mt-2 text-center">
              Hvis tom brukes auto-bilde basert på by.
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Filming tip
            </div>
            <p className="mt-2 text-sm text-cream/80 leading-relaxed">
              Shoot between <span className="text-primary">21:30 and 23:00</span> —
              ember street lamps warm the navy sky, foot traffic thins, and
              cobblestones reflect the right way.
            </p>
            <Link
              to="/tips"
              className="mt-3 inline-block text-[11px] uppercase tracking-[0.2em] text-primary hover:text-primary/80"
            >
              Se alle tips →
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}

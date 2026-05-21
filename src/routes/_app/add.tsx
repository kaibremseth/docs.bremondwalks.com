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
import { useServerFn } from "@tanstack/react-start";
import { notifyTourEvent } from "@/lib/discord.functions";
import { FilmingTipPicker } from "@/components/FilmingTipPicker";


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
  const [filmingTipId, setFilmingTipId] = useState<string | null>(null);
  const [customFilmingTip, setCustomFilmingTip] = useState("");
  const [busy, setBusy] = useState(false);
  const notifyDiscord = useServerFn(notifyTourEvent);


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
    const country = String(f.get("country") ?? "");
    const date = String(f.get("date") ?? "");
    const notes = String(f.get("notes") ?? "") || null;
    const youtube = status === "Completed" ? String(f.get("youtube") ?? "") || null : null;
    const distance_km = status === "Completed" && f.get("distance") ? Number(f.get("distance")) : null;
    const duration_min = status === "Completed" && f.get("duration") ? Number(f.get("duration")) : null;
    setBusy(true);
    try {
      const { error } = await supabase.from("tours").insert({
        title,
        city,
        country,
        tour_date: date,
        status,
        notes,
        thumbnail_url: thumbnailUrl,
        youtube_url: youtube,
        distance_km,
        duration_min,
        filming_tip_id: status === "Planned" ? filmingTipId : null,
        custom_filming_tip:
          status === "Planned" && customFilmingTip.trim()
            ? customFilmingTip.trim()
            : null,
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
      // Fire-and-forget Discord webhook(s) — never block save on this
      const baseEvent = {
        title,
        city,
        country,
        date,
        notes,
        thumbnail: thumbnailUrl,
        youtube,
        distance_km,
        duration_min,
      };
      notifyDiscord({
        data: { ...baseEvent, kind: status === "Completed" ? "completed" : "planned" },
      }).catch(() => {});
      if (status === "Completed" && youtube) {
        notifyDiscord({ data: { ...baseEvent, kind: "youtube_link" } }).catch(() => {});
      }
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
        eyebrow={t("add.eyebrow")}
        title={t("add.title")}
        subtitle={t("add.sub")}
      />

      <form className="grid lg:grid-cols-3 gap-6 animate-fade-up" onSubmit={onSubmit}>
        <div className="lg:col-span-2 glass-strong rounded-2xl p-6 md:p-8 space-y-5">
          <Field label={t("add.tourTitle")}>
            <Input name="title" required placeholder="e.g. Prague Bridges After Midnight"
              className="bg-navy/40 border-border/60 h-11 text-cream" />
          </Field>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label={t("add.date")} icon={Calendar}>
              <Input name="date" type="date" required className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
            <Field label={t("add.status")}>
              <Select value={status} onValueChange={(v) => setStatus(v as "Planned" | "Completed")}>
                <SelectTrigger className="bg-navy/40 border-border/60 h-11 text-cream">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planned">{t("add.statusPlanned")}</SelectItem>
                  <SelectItem value="Completed">{t("add.statusCompleted")}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label={t("add.city")} icon={MapPin}>
              <Input name="city" required placeholder="Prague" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
            <Field label={t("add.country")}>
              <Input name="country" required placeholder="Czechia" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
          </div>

          <Field label={t("add.notes")}>
            <Textarea name="notes" rows={4} placeholder={t("add.notesPlaceholder")}
              className="bg-navy/40 border-border/60 text-cream resize-none" />
          </Field>

          {status === "Completed" && (
            <div className="grid md:grid-cols-3 gap-5 pt-2 animate-fade-up">
              <Field label={t("add.youtube")} icon={Youtube}>
                <Input name="youtube" placeholder="https://youtube.com/…"
                  className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
              <Field label={t("add.distance")} icon={Footprints}>
                <Input name="distance" type="number" step="0.1" placeholder="6.8"
                  className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
              <Field label={t("add.duration")} icon={Clock}>
                <Input name="duration" type="number" placeholder="92"
                  className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => navigate({ to: "/" })}
              className="rounded-full px-5 py-2.5 text-sm text-cream/80 hover:text-cream transition-colors">
              {t("common.cancel")}
            </button>
            <button type="submit" disabled={busy}
              className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.5)] transition-all disabled:opacity-60">
              {busy ? t("common.saving") : t("add.save")}
            </button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass rounded-2xl p-6">
            <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {t("add.thumbnail")}
            </Label>
            <div className="mt-3">
              <ImageUpload
                bucket="tour-thumbnails"
                value={thumbnailUrl}
                onChange={setThumbnailUrl}
                label={t("add.uploadThumbnail")}
              />
            </div>
            <div className="text-[11px] text-muted-foreground mt-2 text-center">
              {t("add.thumbnailHint")}
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {t("add.filmingTip")}
            </div>
            <p className="mt-2 text-sm text-cream/80 leading-relaxed">{t("add.tipBody")}</p>
            <Link
              to="/tips"
              className="mt-3 inline-block text-[11px] uppercase tracking-[0.2em] text-primary hover:text-primary/80"
            >
              {t("add.seeAllTips")}
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}

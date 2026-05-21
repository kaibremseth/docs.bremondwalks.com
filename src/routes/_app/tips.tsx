import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/i18n/LanguageProvider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/ImageUpload";
import { toast } from "sonner";
import { Lightbulb, Plus, Pencil, Trash2, Tag, Calendar } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_app/tips")({
  head: () => ({
    meta: [
      { title: "Filming Tips — BremondWalks" },
      { name: "description", content: "Cinematic filming tips for night walks." },
    ],
  }),
  component: TipsPage,
});

type Tip = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  category: string;
  created_at: string;
};

const CATEGORIES = ["General", "Lighting", "Camera", "Audio", "Route", "Weather"];

function useTips() {
  return useQuery({
    queryKey: ["filming_tips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("filming_tips")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Tip[];
    },
  });
}

function TipForm({ tip, onClose }: { tip?: Tip; onClose: () => void }) {
  const { t } = useT();
  const qc = useQueryClient();
  const [title, setTitle] = useState(tip?.title ?? "");
  const [description, setDescription] = useState(tip?.description ?? "");
  const [category, setCategory] = useState(tip?.category ?? "General");
  const [imageUrl, setImageUrl] = useState<string | null>(tip?.image_url ?? null);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!title.trim() || !description.trim()) {
      toast.error(t("tips.validation.required"));
      return;
    }
    setBusy(true);
    try {
      if (tip) {
        const { error } = await supabase
          .from("filming_tips")
          .update({ title, description, category, image_url: imageUrl })
          .eq("id", tip.id);
        if (error) throw error;
        toast.success(t("tips.toast.updated"));
      } else {
        const { error } = await supabase
          .from("filming_tips")
          .insert({ title, description, category, image_url: imageUrl });
        if (error) throw error;
        toast.success(t("tips.toast.created"));
      }
      qc.invalidateQueries({ queryKey: ["filming_tips"] });
      onClose();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {t("tips.field.title")}
        </Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("tips.field.titlePlaceholder")}
          className="bg-navy/40 border-border/60 text-cream"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {t("tips.field.category")}
        </Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="bg-navy/40 border-border/60 text-cream">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {t("tips.field.description")}
        </Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder={t("tips.field.descriptionPlaceholder")}
          className="bg-navy/40 border-border/60 text-cream resize-none"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {t("tips.field.image")}
        </Label>
        <ImageUpload
          bucket="filming-tips"
          value={imageUrl}
          onChange={setImageUrl}
          aspect="video"
          label={t("tips.field.imageUpload")}
        />
      </div>
      <DialogFooter>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-5 py-2 text-sm text-cream/80 hover:text-cream"
        >
          {t("common.cancel")}
        </button>
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm font-medium disabled:opacity-60"
        >
          {busy ? t("common.saving") : tip ? t("tips.saveChanges") : t("tips.create")}
        </button>
      </DialogFooter>
    </div>
  );
}

function TipCard({ tip, isAdmin }: { tip: Tip; isAdmin: boolean }) {
  const { t } = useT();
  const qc = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const { mutate: del, isPending } = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("filming_tips").delete().eq("id", tip.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["filming_tips"] });
      toast.success(t("tips.toast.deleted"));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <article className="group relative overflow-hidden rounded-2xl glass hover:border-primary/40 transition-all duration-500 hover:-translate-y-1 flex flex-col">
      {tip.image_url ? (
        <div className="relative aspect-video overflow-hidden">
          <img
            src={tip.image_url}
            alt={tip.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[1.4s] group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/70 backdrop-blur px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-primary">
              <Tag className="h-3 w-3" />
              {tip.category}
            </span>
          </div>
        </div>
      ) : (
        <div className="relative aspect-video bg-gradient-to-br from-navy/60 to-ink/60 grid place-items-center">
          <Lightbulb className="h-10 w-10 text-primary/60" />
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/70 backdrop-blur px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-primary">
              <Tag className="h-3 w-3" />
              {tip.category}
            </span>
          </div>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-xl text-cream leading-tight">{tip.title}</h3>
        <p className="mt-2 text-sm text-cream/70 leading-relaxed flex-1">{tip.description}</p>
        <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3 w-3" />
            {new Date(tip.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
          {isAdmin && (
            <div className="flex items-center gap-2">
              <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogTrigger asChild>
                  <button
                    className="h-7 w-7 grid place-items-center rounded-full glass hover:border-primary/40 text-cream/80 hover:text-primary transition-colors"
                    aria-label={t("common.edit")}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </DialogTrigger>
                <DialogContent className="glass-strong border-border/60 bg-ink/95 text-cream max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{t("tips.edit")}</DialogTitle>
                  </DialogHeader>
                  <TipForm tip={tip} onClose={() => setEditOpen(false)} />
                </DialogContent>
              </Dialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    className="h-7 w-7 grid place-items-center rounded-full glass hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
                    aria-label={t("common.delete")}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="glass-strong border-border/60 bg-ink/95 text-cream">
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t("tips.delete")}</AlertDialogTitle>
                    <AlertDialogDescription className="text-cream/70">
                      {t("tips.deleteConfirm", { title: tip.title })}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-transparent border-cream/20 text-cream hover:bg-cream/10">
                      {t("common.cancel")}
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => del()}
                      disabled={isPending}
                      className="bg-red-500/80 text-white hover:bg-red-500 border-none"
                    >
                      {isPending ? t("tips.deleting") : t("common.delete")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function TipsPage() {
  const { t } = useT();
  const { isAdmin } = useAuth();
  const { data: tips = [], isLoading } = useTips();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div>
      <PageHeader
        eyebrow={t("tips.eyebrow")}
        title={t("tips.title")}
        subtitle={t("tips.sub")}
        actions={
          isAdmin ? (
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <button className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-4 py-2 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all">
                  <Plus className="h-3.5 w-3.5" />
                  {t("tips.new")}
                </button>
              </DialogTrigger>
              <DialogContent className="glass-strong border-border/60 bg-ink/95 text-cream max-w-lg">
                <DialogHeader>
                  <DialogTitle>{t("tips.create")}</DialogTitle>
                </DialogHeader>
                <TipForm onClose={() => setCreateOpen(false)} />
              </DialogContent>
            </Dialog>
          ) : null
        }
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t("tips.loading")}</p>
      ) : tips.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <Lightbulb className="h-8 w-8 text-primary mx-auto mb-3" />
          <p className="text-cream">{t("tips.empty")}</p>
          <p className="text-sm text-muted-foreground mt-1">
            {isAdmin ? t("tips.emptyAdmin") : t("tips.emptyVisitor")}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
          {tips.map((tip) => (
            <TipCard key={tip.id} tip={tip} isAdmin={isAdmin} />
          ))}
        </div>
      )}
    </div>
  );
}

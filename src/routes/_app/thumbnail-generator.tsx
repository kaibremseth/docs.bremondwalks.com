import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, Download, Save, Trash2, Image as ImageIcon, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUpload } from "@/components/ImageUpload";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useT } from "@/i18n/LanguageProvider";
import { useAtmosphereTags } from "@/hooks/useAtmosphereTags";

export const Route = createFileRoute("/_app/thumbnail-generator")({
  head: () => ({
    meta: [
      { title: "Thumbnail Generator — BremondWalks" },
      { name: "description", content: "Generate cinematic 4K thumbnails for BremondWalks tours." },
    ],
  }),
  component: ThumbnailGeneratorPage,
});

const BUCKET = "generated-thumbnails";
const W = 1280;
const H = 720;

type Thumb = {
  id: string;
  city: string;
  title: string;
  subtitle: string;
  atmosphere_labels: string[];
  background_url: string | null;
  image_url: string;
  created_at: string;
};

function ThumbnailGeneratorPage() {
  const { isAdmin, isAdminLoading } = useAuth();
  const { t } = useT();
  const qc = useQueryClient();

  const [bg, setBg] = useState<string | null>(null);
  const [city, setCity] = useState("PARIS");
  const [title, setTitle] = useState("Sunset Walk Along the Seine");
  const [labels, setLabels] = useState<string[]>(["Golden Hour", "River Walk", "Old Town"]);
  const [customLabel, setCustomLabel] = useState("");
  const [saving, setSaving] = useState(false);

  const { data: atmosphereTags } = useAtmosphereTags();

  // Subtitle is derived from selected atmosphere labels to keep the canvas design intact.
  const subtitle = useMemo(() => labels.join(" · "), [labels]);

  const visibleLabels = useMemo(() => labels.slice(0, 6), [labels]);

  function toggleLabel(label: string) {
    setLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label],
    );
  }

  function addCustomLabel() {
    const clean = customLabel.trim();
    if (!clean) return;
    if (!labels.includes(clean)) setLabels((prev) => [...prev, clean]);
    setCustomLabel("");
  }

  function removeLabel(label: string) {
    setLabels((prev) => prev.filter((l) => l !== label));
  }

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  // Load background image element
  useEffect(() => {
    if (!bg) {
      bgImgRef.current = null;
      draw();
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      bgImgRef.current = img;
      draw();
    };
    img.onerror = () => {
      bgImgRef.current = null;
      draw();
    };
    img.src = bg;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bg]);

  // Redraw whenever inputs change
  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, title, subtitle, labels]);

  function draw() {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.clearRect(0, 0, W, H);
    if (bgImgRef.current) {
      const img = bgImgRef.current;
      const ar = img.width / img.height;
      const tar = W / H;
      let dw = W;
      let dh = H;
      let dx = 0;
      let dy = 0;
      if (ar > tar) {
        dh = H;
        dw = H * ar;
        dx = (W - dw) / 2;
      } else {
        dw = W;
        dh = W / ar;
        dy = (H - dh) / 2;
      }
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#0a1428");
      grad.addColorStop(1, "#1a2942");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // Dark navy gradient overlay
    const overlay = ctx.createLinearGradient(0, 0, 0, H);
    overlay.addColorStop(0, "rgba(8, 15, 32, 0.85)");
    overlay.addColorStop(0.45, "rgba(8, 15, 32, 0.35)");
    overlay.addColorStop(1, "rgba(8, 15, 32, 0.92)");
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, H);

    // Warm orange side glow
    const glow = ctx.createRadialGradient(W * 0.85, H * 0.5, 50, W * 0.85, H * 0.5, 600);
    glow.addColorStop(0, "rgba(232, 120, 50, 0.35)");
    glow.addColorStop(1, "rgba(232, 120, 50, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Top-left logo
    ctx.save();
    ctx.translate(48, 48);
    // Footprint mark
    ctx.fillStyle = "rgba(232, 120, 50, 0.18)";
    roundRect(ctx, 0, 0, 44, 44, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 120, 50, 0.6)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, 0, 0, 44, 44, 8);
    ctx.stroke();
    ctx.fillStyle = "#e87832";
    ctx.beginPath();
    ctx.ellipse(22, 18, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(15, 30, 3.5, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(29, 30, 3.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f5ead5";
    ctx.font = "700 22px 'Inter', sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText("BREMOND", 58, 4);
    ctx.fillStyle = "#e87832";
    const bw = ctx.measureText("BREMOND").width;
    ctx.fillText("WALKS", 58 + bw, 4);
    ctx.fillStyle = "rgba(245, 234, 213, 0.55)";
    ctx.font = "500 11px 'Inter', sans-serif";
    ctx.fillText("4K TOURS · EUROPE", 58, 30);
    ctx.restore();

    // Top-right 4K Ultra HD badge
    ctx.save();
    const badgeText = "4K ULTRA HD";
    ctx.font = "700 14px 'Inter', sans-serif";
    const bpadX = 16;
    const bw2 = ctx.measureText(badgeText).width + bpadX * 2;
    const bh2 = 32;
    const bx = W - 48 - bw2;
    const by = 48;
    ctx.fillStyle = "rgba(232, 120, 50, 0.95)";
    roundRect(ctx, bx, by, bw2, bh2, 6);
    ctx.fill();
    ctx.fillStyle = "#0a1428";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, bx + bpadX, by + bh2 / 2 + 1);
    ctx.restore();

    // City text — large cinematic serif
    ctx.save();
    ctx.fillStyle = "#f5ead5";
    ctx.font = '700 140px "Playfair Display", "Times New Roman", serif';
    ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 4;
    const cityText = city.toUpperCase();
    // Fit
    let fontSize = 140;
    while (ctx.measureText(cityText).width > W - 120 && fontSize > 60) {
      fontSize -= 4;
      ctx.font = `700 ${fontSize}px "Playfair Display", "Times New Roman", serif`;
    }
    ctx.fillText(cityText, 60, H / 2 - 10);
    ctx.restore();

    // Orange title
    ctx.save();
    ctx.fillStyle = "#e87832";
    ctx.font = "700 38px 'Inter', sans-serif";
    ctx.textBaseline = "top";
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 8;
    wrapText(ctx, title, 60, H / 2 + 20, W - 120, 44);
    ctx.restore();

    // Subtitle
    ctx.save();
    ctx.fillStyle = "rgba(245, 234, 213, 0.78)";
    ctx.font = "400 22px 'Inter', sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText(subtitle, 60, H / 2 + 120);
    ctx.restore();

    // Bottom bar
    ctx.save();
    const barH = 72;
    const barY = H - barH;
    const barGrad = ctx.createLinearGradient(0, barY, 0, H);
    barGrad.addColorStop(0, "rgba(8, 15, 32, 0)");
    barGrad.addColorStop(0.4, "rgba(8, 15, 32, 0.85)");
    barGrad.addColorStop(1, "rgba(8, 15, 32, 0.98)");
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, barY - 30, W, barH + 30);

    // Top accent line
    ctx.fillStyle = "rgba(232, 120, 50, 0.8)";
    ctx.fillRect(60, barY + 8, 80, 2);

    ctx.fillStyle = "#f5ead5";
    ctx.font = "600 18px 'Inter', sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("CITY AMBIENCE", 60, barY + barH / 2 + 6);
    const labelLeft = "CITY AMBIENCE";
    const llw = ctx.measureText(labelLeft).width;
    ctx.fillStyle = "rgba(232, 120, 50, 0.9)";
    ctx.beginPath();
    ctx.arc(60 + llw + 18, barY + barH / 2 + 6, 3, 0, Math.PI * 2);
    ctx.fill();

    const rightText = "REAL SOUNDS";
    ctx.fillStyle = "#f5ead5";
    const rw = ctx.measureText(rightText).width;
    ctx.fillText(rightText, W - 60 - rw, barY + barH / 2 + 6);
    ctx.fillStyle = "rgba(232, 120, 50, 0.9)";
    ctx.beginPath();
    ctx.arc(W - 60 - rw - 14, barY + barH / 2 + 6, 3, 0, Math.PI * 2);
    ctx.fill();

    // Atmosphere chips along middle of bar (above)
    if (visibleLabels.length) {
      ctx.font = "500 13px 'Inter', sans-serif";
      let x = W / 2;
      const chipY = barY - 50;
      const gap = 10;
      const widths = visibleLabels.map((l) => ctx.measureText(l.toUpperCase()).width + 24);
      const total = widths.reduce((a, b) => a + b, 0) + gap * (visibleLabels.length - 1);
      x = (W - total) / 2;
      visibleLabels.forEach((l, i) => {
        const w = widths[i];
        ctx.fillStyle = "rgba(232, 120, 50, 0.18)";
        roundRect(ctx, x, chipY, w, 28, 14);
        ctx.fill();
        ctx.strokeStyle = "rgba(232, 120, 50, 0.55)";
        ctx.lineWidth = 1;
        roundRect(ctx, x, chipY, w, 28, 14);
        ctx.stroke();
        ctx.fillStyle = "#f5ead5";
        ctx.textBaseline = "middle";
        ctx.fillText(l.toUpperCase(), x + 12, chipY + 15);
        x += w + gap;
      });
    }
    ctx.restore();
  }

  function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
    const words = text.split(" ");
    let line = "";
    let yy = y;
    let lines = 0;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = words[i];
        yy += lh;
        lines++;
        if (lines >= 1) {
          // truncate further if 3rd line needed
        }
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  async function exportPng(): Promise<Blob | null> {
    const c = canvasRef.current;
    if (!c) return null;
    return await new Promise((res) => c.toBlob((b) => res(b), "image/png"));
  }

  async function handleDownload() {
    const blob = await exportPng();
    if (!blob) return toast.error("Could not export thumbnail.");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(city || "thumbnail").toLowerCase().replace(/\s+/g, "-")}-1280x720.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function handleSave() {
    if (!isAdmin) return;
    setSaving(true);
    try {
      const blob = await exportPng();
      if (!blob) throw new Error("Canvas export failed");
      const path = `${crypto.randomUUID()}.png`;
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { cacheControl: "3600", contentType: "image/png", upsert: false });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const { error: insErr } = await supabase.from("generated_thumbnails").insert({
        city,
        title,
        subtitle,
        atmosphere_labels: labels,
        background_url: bg,
        image_url: pub.publicUrl,
      });
      if (insErr) throw insErr;
      toast.success("Thumbnail saved to library.");
      qc.invalidateQueries({ queryKey: ["generated_thumbnails"] });
    } catch (e) {
      toast.error((e as Error).message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  // Library
  const { data: library } = useQuery({
    queryKey: ["generated_thumbnails"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("generated_thumbnails")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Thumb[];
    },
  });

  const delMut = useMutation({
    mutationFn: async (item: Thumb) => {
      const { error } = await supabase.from("generated_thumbnails").delete().eq("id", item.id);
      if (error) throw error;
      // attempt to remove file
      try {
        const path = item.image_url.split(`/${BUCKET}/`)[1];
        if (path) await supabase.storage.from(BUCKET).remove([path]);
      } catch {}
    },
    onSuccess: () => {
      toast.success("Removed.");
      qc.invalidateQueries({ queryKey: ["generated_thumbnails"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  function loadFromLibrary(item: Thumb) {
    setCity(item.city);
    setTitle(item.title);
    setLabels(item.atmosphere_labels ?? []);
    setBg(item.background_url ?? null);
  }

  if (isAdminLoading) {
    return <div className="text-muted-foreground text-sm">{t("common.loading")}</div>;
  }
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto mt-20 glass rounded-2xl p-8 text-center">
        <Lock className="h-10 w-10 mx-auto text-primary mb-4" />
        <h2 className="font-display text-2xl text-cream">Admin only</h2>
        <p className="text-sm text-muted-foreground mt-2">
          The Thumbnail Generator is restricted to creators.
        </p>
        <Link to="/auth" className="inline-block mt-5 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Studio · Creator Tools"
        title="Thumbnail Generator"
        subtitle="Create cinematic 1280×720 YouTube thumbnails in the BremondWalks style."
      />

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Live preview */}
        <div className="space-y-4">
          <div className="glass rounded-2xl overflow-hidden border border-border/40">
            <div className="bg-black/40 px-4 py-2 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
              <span>Live preview · 1280 × 720</span>
              <span className="text-primary/80">16:9</span>
            </div>
            <div className="bg-ink/60 p-3">
              <canvas
                ref={canvasRef}
                width={W}
                height={H}
                className="w-full h-auto rounded-lg shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] block"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
            >
              <Download className="h-4 w-4" /> Download PNG
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full glass px-5 py-2.5 text-sm text-cream hover:border-primary/40 transition-colors disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save to library"}
            </button>
          </div>
        </div>

        {/* Edit panel */}
        <div className="glass rounded-2xl p-5 space-y-4 h-fit">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Editor</div>

          <div className="space-y-2">
            <Label className="text-xs">Background image</Label>
            <ImageUpload
              bucket={BUCKET}
              value={bg}
              onChange={(u) => setBg(u)}
              aspect="video"
              label="Upload background"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">City name</Label>
            <Input value={city} onChange={(e) => setCity(e.target.value)} maxLength={24} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Video title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Atmosphere labels</Label>
            <p className="text-[10px] text-muted-foreground/80">
              Pick from your existing atmosphere tags, or add a custom label. Selected labels appear as chips on the thumbnail.
            </p>
            {atmosphereTags && atmosphereTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {atmosphereTags.map((tag) => {
                  const active = labels.includes(tag.label);
                  return (
                    <button
                      type="button"
                      key={tag.id}
                      onClick={() => toggleLabel(tag.label)}
                      className={
                        "text-[10px] uppercase tracking-wider px-2 py-1 rounded-full border transition-colors " +
                        (active
                          ? "bg-primary/25 border-primary/60 text-cream"
                          : "bg-transparent border-border/50 text-muted-foreground hover:border-primary/40 hover:text-cream")
                      }
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <Input
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomLabel();
                  }
                }}
                placeholder="Add custom label"
                maxLength={40}
              />
              <button
                type="button"
                onClick={addCustomLabel}
                className="rounded-md glass px-3 text-xs hover:border-primary/40"
              >
                Add
              </button>
            </div>
            {labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {labels.map((l) => (
                  <span
                    key={l}
                    className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider pl-2 pr-1 py-1 rounded-full bg-primary/15 border border-primary/30 text-cream"
                  >
                    {l}
                    <button
                      type="button"
                      onClick={() => removeLabel(l)}
                      className="h-4 w-4 grid place-items-center rounded-full hover:bg-primary/30"
                      aria-label={`Remove ${l}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Library */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-cream">Thumbnail library</h3>
          <span className="text-xs text-muted-foreground">{library?.length ?? 0} saved</span>
        </div>
        {!library || library.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
            <ImageIcon className="h-8 w-8 mx-auto text-primary/70 mb-3" />
            No thumbnails saved yet. Generate one above and hit "Save to library".
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {library.map((item) => (
              <div key={item.id} className="glass rounded-xl overflow-hidden group">
                <div className="aspect-video bg-ink/60 overflow-hidden">
                  <img src={item.image_url} alt={item.city} className="w-full h-full object-cover" />
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-sm text-cream truncate">{item.city}</div>
                      <div className="text-[11px] text-muted-foreground truncate">{item.title}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <a
                        href={item.image_url}
                        download={`${item.city.toLowerCase()}-thumbnail.png`}
                        target="_blank"
                        rel="noreferrer"
                        className="h-7 w-7 grid place-items-center rounded-full glass hover:border-primary/40"
                        title="Download"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                      <button
                        onClick={() => loadFromLibrary(item)}
                        className="h-7 w-7 grid place-items-center rounded-full glass hover:border-primary/40"
                        title="Load into editor"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => delMut.mutate(item)}
                        className="h-7 w-7 grid place-items-center rounded-full glass hover:border-red-500/60 hover:text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {item.atmosphere_labels.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {item.atmosphere_labels.slice(0, 4).map((l) => (
                        <span
                          key={l}
                          className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-cream/80"
                        >
                          {l}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

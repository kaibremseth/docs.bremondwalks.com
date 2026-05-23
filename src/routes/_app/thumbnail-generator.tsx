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

    const NAVY_DEEP = "#06101f";
    const ORANGE = "#e87832";
    const ORANGE_SOFT = "rgba(232, 120, 50, 0.55)";
    const CREAM = "#f5ead5";

    // --- Background ---
    ctx.clearRect(0, 0, W, H);
    if (bgImgRef.current) {
      const img = bgImgRef.current;
      const ar = img.width / img.height;
      const tar = W / H;
      let dw = W, dh = H, dx = 0, dy = 0;
      if (ar > tar) { dh = H; dw = H * ar; dx = (W - dw) / 2; }
      else { dw = W; dh = W / ar; dy = (H - dh) / 2; }
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, NAVY_DEEP);
      grad.addColorStop(1, "#152442");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // Left-side cinematic navy gradient (fades into bg on right)
    const leftGrad = ctx.createLinearGradient(0, 0, W, 0);
    leftGrad.addColorStop(0, "rgba(6, 16, 31, 0.97)");
    leftGrad.addColorStop(0.5, "rgba(6, 16, 31, 0.9)");
    leftGrad.addColorStop(0.75, "rgba(6, 16, 31, 0.45)");
    leftGrad.addColorStop(1, "rgba(6, 16, 31, 0.08)");
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle vertical vignette
    const vGrad = ctx.createLinearGradient(0, 0, 0, H);
    vGrad.addColorStop(0, "rgba(6, 16, 31, 0.35)");
    vGrad.addColorStop(0.5, "rgba(6, 16, 31, 0)");
    vGrad.addColorStop(1, "rgba(6, 16, 31, 0.55)");
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, W, H);

    // Warm orange glow on right
    const glow = ctx.createRadialGradient(W * 0.78, H * 0.6, 60, W * 0.78, H * 0.6, 520);
    glow.addColorStop(0, "rgba(232, 120, 50, 0.22)");
    glow.addColorStop(1, "rgba(232, 120, 50, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // ===== TOP LEFT: Circular B logo + wordmark =====
    ctx.save();
    const logoX = 56;
    const logoY = 56;
    const R = 32;
    ctx.beginPath();
    ctx.arc(logoX + R, logoY + R, R, 0, Math.PI * 2);
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(logoX + R, logoY + R, R - 2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10, 20, 40, 0.55)";
    ctx.fill();
    ctx.fillStyle = ORANGE;
    ctx.font = '700 40px "Playfair Display", Georgia, serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText("B", logoX + R, logoY + R + 3);
    ctx.textAlign = "left";

    const wmX = logoX + R * 2 + 18;
    ctx.font = "700 30px 'Inter', sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = CREAM;
    ctx.fillText("BREMOND", wmX, logoY + 32);
    const bwm = ctx.measureText("BREMOND").width;
    ctx.fillStyle = ORANGE;
    ctx.fillText("WALKS", wmX + bwm, logoY + 32);

    ctx.font = "600 13px 'Inter', sans-serif";
    ctx.fillStyle = "rgba(245, 234, 213, 0.82)";
    ctx.fillText("REAL PLACES.  REAL ATMOSPHERE.", wmX, logoY + 56);
    ctx.restore();

    // ===== TOP RIGHT: 4K ULTRA HD badge (stacked) =====
    ctx.save();
    const badgeW = 100;
    const badgeH = 84;
    const bx = W - 56 - badgeW;
    const by = 48;
    ctx.fillStyle = ORANGE;
    roundRect(ctx, bx, by, badgeW, badgeH, 8);
    ctx.fill();
    ctx.fillStyle = NAVY_DEEP;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 40px 'Inter', sans-serif";
    ctx.fillText("4K", bx + badgeW / 2, by + 30);
    ctx.font = "700 13px 'Inter', sans-serif";
    ctx.fillText("ULTRA HD", bx + badgeW / 2, by + 62);
    ctx.textAlign = "left";
    ctx.restore();

    // Helper: dashed orange frame
    const dashedBox = (x: number, y: number, w: number, h: number) => {
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = ORANGE_SOFT;
      ctx.lineWidth = 1.5;
      roundRect(ctx, x, y, w, h, 6);
      ctx.stroke();
      ctx.restore();
    };

    // ===== City name (huge serif) =====
    const blockX = 50;
    const cityBoxY = 200;
    const cityBoxW = 770;
    const cityBoxH = 190;
    dashedBox(blockX, cityBoxY, cityBoxW, cityBoxH);

    ctx.save();
    ctx.fillStyle = CREAM;
    ctx.textBaseline = "middle";
    let fontSize = 128;
    const cityText = (city || "YOUR CITY").toUpperCase();
    ctx.font = `700 ${fontSize}px "Playfair Display", "Times New Roman", serif`;
    while (ctx.measureText(cityText).width > cityBoxW - 60 && fontSize > 50) {
      fontSize -= 4;
      ctx.font = `700 ${fontSize}px "Playfair Display", "Times New Roman", serif`;
    }
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 3;
    ctx.fillText(cityText, blockX + 28, cityBoxY + cityBoxH / 2);
    ctx.restore();

    // ===== Video title =====
    const titleBoxY = cityBoxY + cityBoxH + 22;
    const titleBoxH = 90;
    dashedBox(blockX, titleBoxY, cityBoxW, titleBoxH);

    ctx.save();
    ctx.fillStyle = ORANGE;
    ctx.textBaseline = "middle";
    let tSize = 52;
    const titleText = (title || "YOUR VIDEO TITLE").toUpperCase();
    ctx.font = `700 ${tSize}px "Playfair Display", "Times New Roman", serif`;
    while (ctx.measureText(titleText).width > cityBoxW - 60 && tSize > 26) {
      tSize -= 2;
      ctx.font = `700 ${tSize}px "Playfair Display", "Times New Roman", serif`;
    }
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 10;
    ctx.fillText(titleText, blockX + 28, titleBoxY + titleBoxH / 2);
    ctx.restore();

    // ===== Decorative star divider =====
    const starCx = blockX + cityBoxW / 2;
    const starCy = titleBoxY + titleBoxH + 24;
    ctx.save();
    ctx.fillStyle = ORANGE;
    drawStar(ctx, starCx, starCy, 4, 10, 4);
    ctx.fill();
    ctx.strokeStyle = ORANGE_SOFT;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(starCx - 70, starCy);
    ctx.lineTo(starCx - 18, starCy);
    ctx.moveTo(starCx + 18, starCy);
    ctx.lineTo(starCx + 70, starCy);
    ctx.stroke();
    ctx.restore();

    // ===== Atmosphere labels box =====
    const atmBoxY = starCy + 22;
    const atmBoxW = 600;
    const atmBoxH = 76;
    const atmBoxX = blockX + (cityBoxW - atmBoxW) / 2;
    dashedBox(atmBoxX, atmBoxY, atmBoxW, atmBoxH);

    ctx.save();
    ctx.fillStyle = CREAM;
    ctx.font = "500 22px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const atmText =
      visibleLabels.length > 0
        ? visibleLabels.join("  |  ")
        : "Add atmosphere tags here";
    ctx.fillText(atmText, atmBoxX + atmBoxW / 2, atmBoxY + atmBoxH / 2);
    ctx.textAlign = "left";
    ctx.restore();

    // ===== BOTTOM BAR =====
    ctx.save();
    const barH = 64;
    const barY = H - barH;
    ctx.fillStyle = ORANGE;
    ctx.fillRect(0, barY - 2, W, 2);
    ctx.fillStyle = "rgba(6, 16, 31, 0.96)";
    ctx.fillRect(0, barY, W, barH);

    const leftX = 60;
    const midY = barY + barH / 2;
    // Headphones glyph
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(leftX + 14, midY - 2, 14, Math.PI, 2 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = ORANGE;
    roundRect(ctx, leftX, midY - 4, 8, 16, 3);
    ctx.fill();
    roundRect(ctx, leftX + 20, midY - 4, 8, 16, 3);
    ctx.fill();

    ctx.fillStyle = CREAM;
    ctx.font = "700 19px 'Inter', sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("CITY AMBIENCE", leftX + 48, midY);

    const dividerX = leftX + 48 + ctx.measureText("CITY AMBIENCE").width + 40;
    ctx.strokeStyle = "rgba(245, 234, 213, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(dividerX, barY + 14);
    ctx.lineTo(dividerX, barY + barH - 14);
    ctx.stroke();

    // Waveform + REAL SOUNDS
    const wX = dividerX + 28;
    ctx.fillStyle = ORANGE;
    const bars = [8, 16, 22, 14, 22, 10, 18];
    bars.forEach((bh, i) => {
      ctx.fillRect(wX + i * 6, midY - bh / 2, 4, bh);
    });
    ctx.fillStyle = CREAM;
    ctx.font = "700 19px 'Inter', sans-serif";
    ctx.fillText("REAL SOUNDS", wX + bars.length * 6 + 14, midY);
    ctx.restore();
  }

  function drawStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerR: number,
    innerR: number,
  ) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      let x = cx + Math.cos(rot) * outerR;
      let y = cy + Math.sin(rot) * outerR;
      ctx.lineTo(x, y);
      rot += step;
      x = cx + Math.cos(rot) * innerR;
      y = cy + Math.sin(rot) * innerR;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerR);
    ctx.closePath();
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

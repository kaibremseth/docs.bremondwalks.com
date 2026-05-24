import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, Download, Save, Trash2, Image as ImageIcon, Plus } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUpload } from "@/components/ImageUpload";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_app/outro-generator")({
  head: () => ({
    meta: [
      { title: "Outro Generator — BremondWalks" },
      { name: "description", content: "Generate cinematic ending credits for BremondWalks tours." },
    ],
  }),
  component: OutroGeneratorPage,
});

const BUCKET = "generated-outros";
const W = 1920;
const H = 1080;

type Outro = {
  id: string;
  city: string;
  country: string;
  walk_type: string;
  duration: string;
  distance: string;
  steps: string;
  filmed_date: string;
  background_url: string | null;
  background_video_url: string | null;
  scene1_image_url: string | null;
  scene2_image_url: string | null;
  scene3_image_url: string | null;
  scene4_image_url: string | null;
  created_at: string;
};

const NAVY = "#06101f";
const NAVY_2 = "#0d1a30";
const ORANGE = "#e87832";
const ORANGE_SOFT = "rgba(232, 120, 50, 0.55)";
const CREAM = "#f5ead5";

function OutroGeneratorPage() {
  const { isAdmin, isAdminLoading } = useAuth();
  const qc = useQueryClient();

  const [bg, setBg] = useState<string | null>(null);
  const [city, setCity] = useState("Paris");
  const [country, setCountry] = useState("France");
  const [walkType, setWalkType] = useState("Sunset Walk");
  const [duration, setDuration] = useState("1h 24m");
  const [distance, setDistance] = useState("6.4 km");
  const [steps, setSteps] = useState("8,420");
  const [filmedDate, setFilmedDate] = useState(
    new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
  );
  const [activeScene, setActiveScene] = useState<1 | 2 | 3 | 4>(1);
  const [saving, setSaving] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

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

  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScene, city, country, walkType, duration, distance, steps, filmedDate]);

  function paintBackground(ctx: CanvasRenderingContext2D) {
    ctx.clearRect(0, 0, W, H);
    if (bgImgRef.current) {
      const img = bgImgRef.current;
      const ar = img.width / img.height;
      const tar = W / H;
      let dw = W,
        dh = H,
        dx = 0,
        dy = 0;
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
      ctx.fillStyle = "rgba(6,16,31,0.78)";
      ctx.fillRect(0, 0, W, H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, NAVY);
      grad.addColorStop(1, NAVY_2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }
    // vignette
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.65)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
    // warm glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.62, 100, W / 2, H * 0.62, 900);
    glow.addColorStop(0, "rgba(232,120,50,0.22)");
    glow.addColorStop(1, "rgba(232,120,50,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  function drawCorner(ctx: CanvasRenderingContext2D) {
    ctx.save();
    const x = 80,
      y = 70,
      R = 32;
    ctx.beginPath();
    ctx.arc(x + R, y + R, R, 0, Math.PI * 2);
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = ORANGE;
    ctx.font = '700 38px "Playfair Display", Georgia, serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText("B", x + R, y + R + 2);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    const wmX = x + R * 2 + 18;
    ctx.font = "700 26px 'Inter', sans-serif";
    ctx.fillStyle = CREAM;
    ctx.fillText("BREMOND", wmX, y + 30);
    const bw = ctx.measureText("BREMOND").width;
    ctx.fillStyle = ORANGE;
    ctx.fillText("WALKS", wmX + bw, y + 30);

    ctx.font = "600 11px 'Inter', sans-serif";
    ctx.fillStyle = "rgba(245,234,213,0.78)";
    ctx.fillText("REAL PLACES.  REAL ATMOSPHERE.", wmX, y + 52);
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
    ctx.closePath();
  }

  function ornamentDivider(ctx: CanvasRenderingContext2D, cx: number, cy: number, width = 280) {
    ctx.save();
    ctx.fillStyle = ORANGE;
    drawStar(ctx, cx, cy, 4, 10, 4);
    ctx.fill();
    ctx.strokeStyle = ORANGE_SOFT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - width / 2, cy);
    ctx.lineTo(cx - 24, cy);
    ctx.moveTo(cx + 24, cy);
    ctx.lineTo(cx + width / 2, cy);
    ctx.stroke();
    ctx.restore();
  }

  function drawSceneNumber(ctx: CanvasRenderingContext2D, n: number) {
    ctx.save();
    ctx.font = "600 14px 'Inter', sans-serif";
    ctx.fillStyle = "rgba(245,234,213,0.55)";
    ctx.textAlign = "right";
    ctx.fillText(`SCENE 0${n} / 04`, W - 90, H - 70);
    ctx.restore();
  }

  function drawScene1(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = CREAM;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 24;
    ctx.font = '600 84px "Playfair Display", Georgia, serif';
    ctx.fillText("Thank you for walking with", W / 2, H / 2 - 80);
    ctx.font = '700 130px "Playfair Display", Georgia, serif';
    ctx.fillStyle = ORANGE;
    ctx.fillText("BremondWalks", W / 2, H / 2 + 60);
    ctx.restore();

    ornamentDivider(ctx, W / 2, H / 2 + 150);

    ctx.save();
    ctx.fillStyle = "rgba(245,234,213,0.85)";
    ctx.textAlign = "center";
    ctx.font = "500 28px 'Inter', sans-serif";
    ctx.letterSpacing = "6px";
    ctx.fillText("REAL PLACES.  REAL ATMOSPHERE.", W / 2, H / 2 + 220);
    ctx.restore();
  }

  function drawScene2(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = CREAM;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 18;
    ctx.font = '700 120px "Playfair Display", Georgia, serif';
    ctx.fillText((city || "City").toUpperCase(), W / 2, 360);
    ctx.font = "500 36px 'Inter', sans-serif";
    ctx.fillStyle = ORANGE;
    ctx.fillText((country || "Country").toUpperCase(), W / 2, 420);
    ctx.restore();

    ornamentDivider(ctx, W / 2, 470);

    const rows: Array<[string, string]> = [
      ["Walk type", walkType],
      ["Duration", duration],
      ["Distance", distance],
      ["Steps", steps],
      ["Filmed", filmedDate],
    ];
    const startY = 540;
    const rowH = 70;
    ctx.save();
    rows.forEach(([label, value], i) => {
      const y = startY + i * rowH;
      ctx.font = "500 22px 'Inter', sans-serif";
      ctx.fillStyle = "rgba(245,234,213,0.55)";
      ctx.textAlign = "right";
      ctx.fillText(label.toUpperCase(), W / 2 - 30, y);
      ctx.font = "600 28px 'Inter', sans-serif";
      ctx.fillStyle = CREAM;
      ctx.textAlign = "left";
      ctx.fillText(value || "—", W / 2 + 30, y);
      // tick
      ctx.fillStyle = ORANGE;
      ctx.beginPath();
      ctx.arc(W / 2, y - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawScene3(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = CREAM;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 18;
    ctx.font = "600 30px 'Inter', sans-serif";
    ctx.fillStyle = "rgba(245,234,213,0.7)";
    ctx.fillText("JOIN THE COMMUNITY", W / 2, 320);
    ctx.fillStyle = CREAM;
    ctx.font = '700 90px "Playfair Display", Georgia, serif';
    ctx.fillText("Walk with us", W / 2, 420);
    ctx.restore();

    ornamentDivider(ctx, W / 2, 480);

    const items = [
      { label: "DISCORD", value: "discord.gg/bremondwalks" },
      { label: "YOUTUBE", value: "youtube.com/@bremondwalks" },
      { label: "WEB", value: "app.bremondwalks.com" },
    ];
    const startY = 580;
    ctx.save();
    items.forEach((it, i) => {
      const y = startY + i * 110;
      ctx.textAlign = "center";
      ctx.font = "500 18px 'Inter', sans-serif";
      ctx.fillStyle = ORANGE;
      ctx.fillText(it.label, W / 2, y);
      ctx.font = '500 44px "Playfair Display", Georgia, serif';
      ctx.fillStyle = CREAM;
      ctx.fillText(it.value, W / 2, y + 48);
    });
    ctx.restore();
  }

  function drawScene4(ctx: CanvasRenderingContext2D) {
    // Big logo
    ctx.save();
    const cx = W / 2;
    const cy = H / 2 - 40;
    const R = 110;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 5;
    ctx.shadowColor = "rgba(232,120,50,0.6)";
    ctx.shadowBlur = 50;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = ORANGE;
    ctx.font = '700 150px "Playfair Display", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("B", cx, cy + 8);
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = '700 78px "Playfair Display", Georgia, serif';
    ctx.fillStyle = CREAM;
    ctx.fillText("BREMOND", cx - 130, cy + 200);
    const bw = ctx.measureText("BREMOND").width;
    ctx.fillStyle = ORANGE;
    ctx.fillText("WALKS", cx - 130 + bw + 20, cy + 200);
    ctx.restore();

    ornamentDivider(ctx, W / 2, cy + 270, 360);

    ctx.save();
    ctx.fillStyle = "rgba(245,234,213,0.6)";
    ctx.textAlign = "center";
    ctx.font = "500 22px 'Inter', sans-serif";
    ctx.fillText("SEE YOU ON THE NEXT WALK", W / 2, cy + 330);
    ctx.restore();
  }

  function draw() {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    paintBackground(ctx);
    drawCorner(ctx);
    if (activeScene === 1) drawScene1(ctx);
    else if (activeScene === 2) drawScene2(ctx);
    else if (activeScene === 3) drawScene3(ctx);
    else drawScene4(ctx);
    drawSceneNumber(ctx, activeScene);
  }

  function renderOffscreen(scene: 1 | 2 | 3 | 4): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d")!;
    paintBackground(ctx);
    drawCorner(ctx);
    if (scene === 1) drawScene1(ctx);
    else if (scene === 2) drawScene2(ctx);
    else if (scene === 3) drawScene3(ctx);
    else drawScene4(ctx);
    drawSceneNumber(ctx, scene);
    return c;
  }

  function downloadCanvas(c: HTMLCanvasElement, name: string) {
    return new Promise<void>((res) => {
      c.toBlob((b) => {
        if (!b) return res();
        const url = URL.createObjectURL(b);
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        res();
      }, "image/png");
    });
  }

  async function handleDownloadCurrent() {
    const c = renderOffscreen(activeScene);
    const slug = (city || "outro").toLowerCase().replace(/\s+/g, "-");
    await downloadCanvas(c, `${slug}-outro-scene${activeScene}.png`);
  }

  async function handleDownloadAll() {
    const slug = (city || "outro").toLowerCase().replace(/\s+/g, "-");
    for (const n of [1, 2, 3, 4] as const) {
      await downloadCanvas(renderOffscreen(n), `${slug}-outro-scene${n}.png`);
    }
  }

  async function canvasBlob(c: HTMLCanvasElement) {
    return await new Promise<Blob | null>((res) => c.toBlob((b) => res(b), "image/png"));
  }

  async function handleSave() {
    if (!isAdmin) return;
    setSaving(true);
    try {
      const urls: Record<string, string> = {};
      const batchId = crypto.randomUUID();
      for (const n of [1, 2, 3, 4] as const) {
        const blob = await canvasBlob(renderOffscreen(n));
        if (!blob) throw new Error("Canvas export failed");
        const path = `${batchId}/scene${n}.png`;
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, blob, { cacheControl: "3600", contentType: "image/png", upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
        urls[`scene${n}_image_url`] = pub.publicUrl;
      }
      const { error: insErr } = await supabase.from("generated_outros").insert({
        city,
        country,
        walk_type: walkType,
        duration,
        distance,
        steps,
        filmed_date: filmedDate,
        background_url: bg,
        ...urls,
      });
      if (insErr) throw insErr;
      toast.success("Outro saved to library.");
      qc.invalidateQueries({ queryKey: ["generated_outros"] });
    } catch (e) {
      toast.error((e as Error).message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const { data: library } = useQuery({
    queryKey: ["generated_outros"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("generated_outros")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Outro[];
    },
  });

  const delMut = useMutation({
    mutationFn: async (item: Outro) => {
      const { error } = await supabase.from("generated_outros").delete().eq("id", item.id);
      if (error) throw error;
      try {
        const paths = [item.scene1_image_url, item.scene2_image_url, item.scene3_image_url, item.scene4_image_url]
          .filter((u): u is string => !!u)
          .map((u) => u.split(`/${BUCKET}/`)[1])
          .filter(Boolean) as string[];
        if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
      } catch {}
    },
    onSuccess: () => {
      toast.success("Removed.");
      qc.invalidateQueries({ queryKey: ["generated_outros"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  function loadFromLibrary(item: Outro) {
    setCity(item.city);
    setCountry(item.country);
    setWalkType(item.walk_type);
    setDuration(item.duration);
    setDistance(item.distance);
    setSteps(item.steps);
    setFilmedDate(item.filmed_date);
    setBg(item.background_url ?? null);
  }

  const scenes = useMemo(
    () => [
      { n: 1 as const, label: "Thank you" },
      { n: 2 as const, label: "Walk stats" },
      { n: 3 as const, label: "Community" },
      { n: 4 as const, label: "Logo fade" },
    ],
    [],
  );

  if (isAdminLoading) {
    return <div className="text-muted-foreground text-sm">Loading…</div>;
  }
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto mt-20 glass rounded-2xl p-8 text-center">
        <Lock className="h-10 w-10 mx-auto text-primary mb-4" />
        <h2 className="font-display text-2xl text-cream">Admin only</h2>
        <p className="text-sm text-muted-foreground mt-2">
          The Outro Generator is restricted to creators.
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
        title="Outro Generator"
        subtitle="Generate cinematic 1920×1080 ending credits in the BremondWalks style."
      />

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-4">
          <div className="glass rounded-2xl overflow-hidden border border-border/40">
            <div className="bg-black/40 px-4 py-2 flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
              <span>Live preview · 1920 × 1080</span>
              <span className="text-primary/80">Scene {activeScene} / 4</span>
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

          <div className="flex flex-wrap gap-2">
            {scenes.map((s) => (
              <button
                key={s.n}
                onClick={() => setActiveScene(s.n)}
                className={
                  "px-3 py-1.5 rounded-full text-xs border transition-colors " +
                  (activeScene === s.n
                    ? "bg-primary/20 border-primary/60 text-cream"
                    : "glass text-muted-foreground hover:border-primary/40")
                }
              >
                Scene {s.n} · {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleDownloadCurrent}
              className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
            >
              <Download className="h-4 w-4" /> Download current scene
            </button>
            <button
              onClick={handleDownloadAll}
              className="inline-flex items-center gap-2 rounded-full glass px-5 py-2.5 text-sm text-cream hover:border-primary/40 transition-colors"
            >
              <Download className="h-4 w-4" /> Download all 4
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
            <p className="text-[10px] text-muted-foreground/70">
              Background applies to every scene with a cinematic dark overlay.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">City</Label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} maxLength={24} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Country</Label>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} maxLength={24} />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Walk type</Label>
            <Input value={walkType} onChange={(e) => setWalkType(e.target.value)} maxLength={40} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Duration</Label>
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} maxLength={16} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Distance</Label>
              <Input value={distance} onChange={(e) => setDistance(e.target.value)} maxLength={16} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Steps</Label>
              <Input value={steps} onChange={(e) => setSteps(e.target.value)} maxLength={16} />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Filmed date</Label>
            <Input value={filmedDate} onChange={(e) => setFilmedDate(e.target.value)} maxLength={40} />
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-cream">Outro library</h3>
          <span className="text-xs text-muted-foreground">{library?.length ?? 0} saved</span>
        </div>
        {!library || library.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
            <ImageIcon className="h-8 w-8 mx-auto text-primary/70 mb-3" />
            No outros saved yet. Generate one above and hit "Save to library".
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {library.map((item) => (
              <div key={item.id} className="glass rounded-xl overflow-hidden group">
                <div className="aspect-video bg-ink/60 overflow-hidden">
                  {item.scene1_image_url && (
                    <img src={item.scene1_image_url} alt={item.city} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-sm text-cream truncate">
                        {item.city}, {item.country}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">{item.walk_type}</div>
                    </div>
                    <div className="flex items-center gap-1">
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
                  <div className="grid grid-cols-4 gap-1">
                    {[item.scene1_image_url, item.scene2_image_url, item.scene3_image_url, item.scene4_image_url].map(
                      (u, i) =>
                        u ? (
                          <a key={i} href={u} target="_blank" rel="noreferrer" className="block aspect-video rounded overflow-hidden border border-border/40">
                            <img src={u} alt={`Scene ${i + 1}`} className="w-full h-full object-cover" />
                          </a>
                        ) : (
                          <div key={i} className="aspect-video rounded bg-ink/60 border border-border/40" />
                        ),
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

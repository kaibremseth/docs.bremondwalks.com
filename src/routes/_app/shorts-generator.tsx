import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Lock,
  Download,
  Save,
  Trash2,
  Upload,
  Play,
  Pause,
  Smartphone,
  Film,
  Loader2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useAtmosphereTags } from "@/hooks/useAtmosphereTags";

export const Route = createFileRoute("/_app/shorts-generator")({
  head: () => ({
    meta: [
      { title: "Shorts Generator — BremondWalks" },
      {
        name: "description",
        content:
          "Turn horizontal walking footage into branded 9:16 vertical clips for TikTok, Reels and Shorts.",
      },
    ],
  }),
  component: ShortsGeneratorPage,
});

const BUCKET = "generated-shorts";
const OUT_W = 1080;
const OUT_H = 1920;

const ORANGE = "#e87832";
const CREAM = "#f5ead5";

type ShortItem = {
  id: string;
  city: string;
  title: string;
  atmosphere_labels: string[];
  source_name: string;
  clip_start: number;
  clip_end: number;
  crop_offset: number;
  video_url: string;
  thumbnail_url: string | null;
  created_at: string;
};

type DeviceFrame = "tiktok" | "reels" | "shorts";

function fmtTime(t: number) {
  if (!isFinite(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function ShortsGeneratorPage() {
  const { isAdmin, isAdminLoading } = useAuth();
  const qc = useQueryClient();
  const { data: atmosphereOptions } = useAtmosphereTags();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState<string>("");
  const [videoDuration, setVideoDuration] = useState(0);
  const [clipStart, setClipStart] = useState(0);
  const [clipEnd, setClipEnd] = useState(0);
  const [cropOffset, setCropOffset] = useState(0.5);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const [city, setCity] = useState("Paris");
  const [title, setTitle] = useState("Golden hour stroll");
  const [tags, setTags] = useState<string[]>(["Cinematic", "Ambient"]);
  const [device, setDevice] = useState<DeviceFrame>("tiktok");

  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("video/")) {
      toast.error("Please upload a video file");
      return;
    }
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const url = URL.createObjectURL(f);
    setVideoUrl(url);
    setSourceName(f.name);
    setClipStart(0);
    setClipEnd(0);
    setCurrentTime(0);
  }

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onMeta = () => {
      setVideoDuration(v.duration || 0);
      setClipEnd(Math.min(v.duration || 0, 15));
    };
    const onTime = () => {
      setCurrentTime(v.currentTime);
      if (playing && v.currentTime >= clipEnd) {
        v.pause();
        v.currentTime = clipStart;
        setPlaying(false);
      }
    };
    const onEnd = () => setPlaying(false);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", onEnd);
    return () => {
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("ended", onEnd);
    };
  }, [videoUrl, playing, clipEnd, clipStart]);

  useEffect(() => {
    function loop() {
      drawFrame();
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [videoUrl, cropOffset, city, title, tags, device]);

  function drawFrame() {
    const canvas = canvasRef.current;
    const v = videoRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, OUT_W, OUT_H);

    if (v && v.videoWidth > 0) {
      const vw = v.videoWidth;
      const vh = v.videoHeight;
      const targetRatio = OUT_W / OUT_H;
      const srcRatio = vw / vh;

      let sx = 0,
        sy = 0,
        sw = vw,
        sh = vh;
      if (srcRatio > targetRatio) {
        sw = vh * targetRatio;
        sx = (vw - sw) * cropOffset;
      } else {
        sh = vw / targetRatio;
        sy = (vh - sh) * 0.3;
      }
      ctx.drawImage(v, sx, sy, sw, sh, 0, 0, OUT_W, OUT_H);
    } else {
      ctx.fillStyle = "#0d1a30";
      ctx.fillRect(0, 0, OUT_W, OUT_H);
      ctx.fillStyle = "rgba(245,234,213,0.4)";
      ctx.font = "italic 42px serif";
      ctx.textAlign = "center";
      ctx.fillText("Upload a horizontal video", OUT_W / 2, OUT_H / 2);
    }

    drawOverlay(ctx);
  }

  function drawOverlay(ctx: CanvasRenderingContext2D) {
    const topGrad = ctx.createLinearGradient(0, 0, 0, 360);
    topGrad.addColorStop(0, "rgba(6,16,31,0.85)");
    topGrad.addColorStop(1, "rgba(6,16,31,0)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, OUT_W, 360);

    const botGrad = ctx.createLinearGradient(0, OUT_H - 520, 0, OUT_H);
    botGrad.addColorStop(0, "rgba(6,16,31,0)");
    botGrad.addColorStop(1, "rgba(6,16,31,0.92)");
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, OUT_H - 520, OUT_W, 520);

    ctx.save();
    ctx.beginPath();
    ctx.arc(80, 100, 36, 0, Math.PI * 2);
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = ORANGE;
    ctx.font = "bold 36px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("B", 80, 102);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = CREAM;
    ctx.font = "600 28px sans-serif";
    ctx.fillText("BREMOND", 132, 95);
    ctx.fillStyle = ORANGE;
    ctx.fillText("WALKS", 132 + ctx.measureText("BREMOND").width, 95);
    ctx.fillStyle = "rgba(245,234,213,0.6)";
    ctx.font = "500 14px sans-serif";
    ctx.fillText("REAL PLACES · REAL ATMOSPHERE", 132, 122);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(232,120,50,0.18)";
    const badgeW = 180;
    const badgeH = 52;
    const badgeX = OUT_W - badgeW - 50;
    const badgeY = 60;
    roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 26);
    ctx.fill();
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 2;
    roundRect(ctx, badgeX, badgeY, badgeW, badgeH, 26);
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = "700 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("4K · 9:16", badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
    ctx.restore();

    ctx.save();
    ctx.textAlign = "left";
    ctx.fillStyle = CREAM;
    ctx.font = "700 130px serif";
    ctx.shadowColor = "rgba(232,120,50,0.45)";
    ctx.shadowBlur = 30;
    ctx.fillText(city.toUpperCase(), 60, OUT_H - 340);
    ctx.shadowBlur = 0;

    ctx.fillStyle = ORANGE;
    ctx.fillRect(60, OUT_H - 320, 90, 4);

    ctx.fillStyle = "rgba(245,234,213,0.92)";
    ctx.font = "italic 400 40px serif";
    wrapText(ctx, title, 60, OUT_H - 260, OUT_W - 120, 48);
    ctx.restore();

    ctx.save();
    let tx = 60;
    const ty = OUT_H - 130;
    ctx.font = "600 22px sans-serif";
    tags.slice(0, 4).forEach((tag) => {
      const padX = 22;
      const padY = 12;
      const w = ctx.measureText(tag).width + padX * 2;
      const h = 44;
      ctx.fillStyle = "rgba(232,120,50,0.18)";
      roundRect(ctx, tx, ty, w, h, 22);
      ctx.fill();
      ctx.strokeStyle = "rgba(232,120,50,0.7)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, tx, ty, w, h, 22);
      ctx.stroke();
      ctx.fillStyle = CREAM;
      ctx.textBaseline = "middle";
      ctx.fillText(tag, tx + padX, ty + h / 2 + 1);
      tx += w + 12;
      if (tx > OUT_W - 180) return;
    });
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(245,234,213,0.5)";
    ctx.font = "500 18px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("@bremondwalks", OUT_W - 60, OUT_H - 70);
    ctx.restore();
  }

  function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
    const words = text.split(" ");
    let line = "";
    let yy = y;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = w;
        yy += lh;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      v.pause();
      setPlaying(false);
    } else {
      if (v.currentTime < clipStart || v.currentTime >= clipEnd) {
        v.currentTime = clipStart;
      }
      v.play();
      setPlaying(true);
    }
  }

  function seek(t: number) {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(videoDuration, t));
  }

  function toggleTag(label: string) {
    setTags((t) => (t.includes(label) ? t.filter((x) => x !== label) : [...t, label]));
  }

  async function exportClip(): Promise<Blob> {
    const v = videoRef.current;
    const canvas = canvasRef.current;
    if (!v || !canvas) throw new Error("Video not ready");

    const stream = canvas.captureStream(30);
    try {
      // @ts-expect-error
      const vStream: MediaStream = v.captureStream ? v.captureStream() : v.mozCaptureStream();
      vStream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch {}

    const mime = pickMime();
    const rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: 8_000_000,
    });
    const chunks: BlobPart[] = [];
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const duration = Math.max(0.5, clipEnd - clipStart);
    return new Promise<Blob>((resolve, reject) => {
      rec.onstop = () => resolve(new Blob(chunks, { type: mime }));
      rec.onerror = (e) => reject(e);

      v.muted = false;
      v.currentTime = clipStart;
      const onReady = () => {
        v.removeEventListener("seeked", onReady);
        rec.start(100);
        const start = performance.now();
        v.play();
        const tick = () => {
          const elapsed = (performance.now() - start) / 1000;
          setExportProgress(Math.min(1, elapsed / duration));
          if (elapsed >= duration) {
            v.pause();
            try { rec.stop(); } catch {}
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      v.addEventListener("seeked", onReady);
    });
  }

  function pickMime(): string {
    const candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1.42E01E",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    for (const c of candidates) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) return c;
    }
    return "video/webm";
  }

  async function handleDownload() {
    if (!videoUrl) {
      toast.error("Upload a video first");
      return;
    }
    setExporting(true);
    setExportProgress(0);
    try {
      const blob = await exportClip();
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bremondwalks-${city.toLowerCase().replace(/\s+/g, "-")}-short.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exported.");
    } catch (e) {
      toast.error((e as Error).message || "Export failed");
    } finally {
      setExporting(false);
      setExportProgress(0);
    }
  }

  async function handleSave() {
    if (!videoUrl) {
      toast.error("Upload a video first");
      return;
    }
    setSaving(true);
    setExportProgress(0);
    try {
      const blob = await exportClip();
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const id = crypto.randomUUID();
      const path = `${id}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: blob.type, upsert: false });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);

      const thumbBlob: Blob = await new Promise((res) =>
        canvasRef.current!.toBlob((b) => res(b!), "image/jpeg", 0.85),
      );
      const thumbPath = `${id}.jpg`;
      await supabase.storage
        .from(BUCKET)
        .upload(thumbPath, thumbBlob, { contentType: "image/jpeg", upsert: false });
      const { data: thumbPub } = supabase.storage.from(BUCKET).getPublicUrl(thumbPath);

      const { error: insErr } = await supabase.from("generated_shorts" as never).insert({
        id,
        city,
        title,
        atmosphere_labels: tags,
        source_name: sourceName,
        clip_start: clipStart,
        clip_end: clipEnd,
        crop_offset: cropOffset,
        video_url: pub.publicUrl,
        thumbnail_url: thumbPub.publicUrl,
      } as never);
      if (insErr) throw insErr;
      toast.success("Saved to library.");
      qc.invalidateQueries({ queryKey: ["generated_shorts"] });
    } catch (e) {
      toast.error((e as Error).message || "Save failed");
    } finally {
      setSaving(false);
      setExportProgress(0);
    }
  }

  const { data: library } = useQuery({
    queryKey: ["generated_shorts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("generated_shorts" as never)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as ShortItem[];
    },
  });

  const delMut = useMutation({
    mutationFn: async (item: ShortItem) => {
      const { error } = await supabase
        .from("generated_shorts" as never)
        .delete()
        .eq("id", item.id);
      if (error) throw error;
      try {
        const paths = [item.video_url, item.thumbnail_url]
          .filter((u): u is string => !!u)
          .map((u) => u.split(`/${BUCKET}/`)[1])
          .filter(Boolean) as string[];
        if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
      } catch {}
    },
    onSuccess: () => {
      toast.success("Removed.");
      qc.invalidateQueries({ queryKey: ["generated_shorts"] });
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const frameStyles = useMemo(
    () => ({
      tiktok: "ring-2 ring-pink-500/40 shadow-[0_0_60px_-20px_rgba(236,72,153,0.5)]",
      reels: "ring-2 ring-fuchsia-500/40 shadow-[0_0_60px_-20px_rgba(217,70,239,0.5)]",
      shorts: "ring-2 ring-red-500/40 shadow-[0_0_60px_-20px_rgba(239,68,68,0.5)]",
    }),
    [],
  );

  if (isAdminLoading) return <div className="text-muted-foreground text-sm">Loading…</div>;
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto mt-20 glass rounded-2xl p-8 text-center">
        <Lock className="h-10 w-10 mx-auto text-primary mb-4" />
        <h2 className="font-display text-2xl text-cream">Admin only</h2>
        <p className="text-sm text-muted-foreground mt-2">
          The Shorts Generator is restricted to creators.
        </p>
        <Link
          to="/auth"
          className="inline-block mt-5 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Studio · Creator Tools"
        title="Shorts Generator"
        subtitle="Crop horizontal walks to cinematic 9:16 for TikTok, Reels and Shorts."
      />

      <div className="grid lg:grid-cols-[420px_1fr] gap-6">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["tiktok", "reels", "shorts"] as DeviceFrame[]).map((d) => (
              <button
                key={d}
                onClick={() => setDevice(d)}
                className={
                  "px-3 py-1.5 rounded-full text-xs border transition-colors capitalize " +
                  (device === d
                    ? "bg-primary/20 border-primary/60 text-cream"
                    : "glass text-muted-foreground hover:border-primary/40")
                }
              >
                <Smartphone className="inline h-3 w-3 mr-1" /> {d}
              </button>
            ))}
          </div>

          <div
            className={
              "mx-auto rounded-[36px] overflow-hidden bg-black p-2 max-w-[320px] " +
              frameStyles[device]
            }
          >
            <canvas
              ref={canvasRef}
              width={OUT_W}
              height={OUT_H}
              className="w-full h-auto rounded-[28px] block"
            />
          </div>

          {videoUrl && (
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={togglePlay}
                className="inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm text-cream hover:border-primary/40"
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {playing ? "Pause" : "Preview"}
              </button>
              <span className="text-xs text-muted-foreground tabular-nums">
                {fmtTime(currentTime)} / {fmtTime(clipEnd - clipStart)}
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleDownload}
              disabled={!videoUrl || exporting || saving}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all disabled:opacity-50"
            >
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {exporting ? `Exporting ${Math.round(exportProgress * 100)}%` : "Export MP4"}
            </button>
            <button
              onClick={handleSave}
              disabled={!videoUrl || saving || exporting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-full glass px-5 py-2.5 text-sm text-cream hover:border-primary/40 transition-colors disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? "Saving…" : "Save to library"}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground/70 text-center">
            Browser export uses MediaRecorder. Output is MP4 when supported (Chrome / Edge),
            WebM otherwise (Firefox / Safari).
          </p>
        </div>

        <div className="space-y-4">
          <video
            ref={videoRef}
            src={videoUrl ?? undefined}
            className="hidden"
            playsInline
            crossOrigin="anonymous"
          />

          <div className="glass rounded-2xl p-5 space-y-4">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              1 · Source video
            </div>
            <label className="block">
              <input type="file" accept="video/*" onChange={onFile} className="hidden" />
              <div className="rounded-xl border border-dashed border-border/60 hover:border-primary/50 transition-colors p-6 text-center cursor-pointer">
                <Upload className="h-6 w-6 mx-auto text-primary mb-2" />
                <div className="text-sm text-cream">
                  {sourceName || "Click to upload horizontal walking video"}
                </div>
                <div className="text-[11px] text-muted-foreground mt-1">
                  MP4, MOV, WebM · processed in your browser
                </div>
              </div>
            </label>
          </div>

          {videoUrl && (
            <div className="glass rounded-2xl p-5 space-y-4">
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                2 · Clip & crop
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <Label className="text-xs">Start</Label>
                  <span className="text-muted-foreground tabular-nums">{fmtTime(clipStart)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={videoDuration}
                  step={0.05}
                  value={clipStart}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setClipStart(v);
                    if (v >= clipEnd) setClipEnd(Math.min(videoDuration, v + 1));
                    seek(v);
                  }}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <Label className="text-xs">End</Label>
                  <span className="text-muted-foreground tabular-nums">{fmtTime(clipEnd)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={videoDuration}
                  step={0.05}
                  value={clipEnd}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setClipEnd(v);
                    if (v <= clipStart) setClipStart(Math.max(0, v - 1));
                    seek(v);
                  }}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <Label className="text-xs">Horizontal framing</Label>
                  <span className="text-muted-foreground tabular-nums">
                    {Math.round(cropOffset * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={cropOffset}
                  onChange={(e) => setCropOffset(parseFloat(e.target.value))}
                  className="w-full accent-primary"
                />
                <p className="text-[10px] text-muted-foreground/70">
                  Slide to pan the 9:16 window across the horizontal frame.
                </p>
              </div>
            </div>
          )}

          <div className="glass rounded-2xl p-5 space-y-4">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              3 · Branding
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">City</Label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} maxLength={20} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={60}
                  placeholder="Short caption"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Atmosphere labels</Label>
              <div className="flex flex-wrap gap-1.5">
                {(atmosphereOptions ?? []).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => toggleTag(t.label)}
                    className={
                      "px-2.5 py-1 rounded-full text-[11px] border transition-colors " +
                      (tags.includes(t.label)
                        ? "bg-primary/25 border-primary/60 text-cream"
                        : "border-border/50 text-muted-foreground hover:border-primary/40")
                    }
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-cream">Shorts library</h3>
          <span className="text-xs text-muted-foreground">{library?.length ?? 0} saved</span>
        </div>
        {!library || library.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center text-sm text-muted-foreground">
            <Film className="h-8 w-8 mx-auto text-primary/70 mb-3" />
            No shorts yet. Export and save your first vertical clip above.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {library.map((item) => (
              <div key={item.id} className="glass rounded-xl overflow-hidden group">
                <div className="aspect-[9/16] bg-ink/60 overflow-hidden relative">
                  {item.thumbnail_url ? (
                    <img
                      src={item.thumbnail_url}
                      alt={item.city}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video src={item.video_url} className="w-full h-full object-cover" muted />
                  )}
                  <a
                    href={item.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute inset-0 grid place-items-center bg-black/0 group-hover:bg-black/40 transition-colors"
                  >
                    <Play className="h-10 w-10 text-cream opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </div>
                <div className="p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-sm text-cream truncate">{item.city}</div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {item.title}
                      </div>
                    </div>
                    <button
                      onClick={() => delMut.mutate(item)}
                      className="h-7 w-7 grid place-items-center rounded-full glass hover:border-red-500/60 hover:text-red-400 shrink-0"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.atmosphere_labels?.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-[10px] px-1.5 py-0.5 rounded-full border border-primary/40 text-cream/80"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <a
                    href={item.video_url}
                    download
                    className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                  >
                    <Download className="h-3 w-3" /> Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <span className="hidden">
        <Plus />
      </span>
    </div>
  );
}

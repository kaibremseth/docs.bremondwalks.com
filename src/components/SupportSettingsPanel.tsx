import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Heart } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppSettings, useUpdateAppSettings, type AppSettings } from "@/hooks/useAppSettings";
import { useAuth } from "@/hooks/useAuth";

type Patch = Partial<Omit<AppSettings, "id" | "updated_at">>;

export function SupportSettingsPanel() {
  const { isAdmin } = useAuth();
  const { data } = useAppSettings();
  const update = useUpdateAppSettings();

  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [btn, setBtn] = useState("");
  const [delay, setDelay] = useState(60);

  useEffect(() => {
    if (!data) return;
    setUrl(data.kofi_url ?? "");
    setTitle(data.kofi_popup_title ?? "");
    setDesc(data.kofi_popup_description ?? "");
    setBtn(data.kofi_popup_button_text ?? "");
    setDelay(data.kofi_popup_delay ?? 60);
  }, [data]);

  if (!isAdmin || !data) return null;

  async function save(patch: Patch) {
    try {
      await update.mutateAsync({ id: data!.id, ...patch });
      toast.success("Support settings saved");
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  return (
    <div className="glass-strong rounded-2xl p-6 md:p-8 mt-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center text-primary">
          <Heart className="h-4 w-4" />
        </div>
        <h3 className="font-display text-xl text-cream">Support Settings</h3>
      </div>
      <p className="text-xs text-muted-foreground max-w-xl mt-1">
        Configure subtle Ko-fi support placements across the app.
      </p>

      <Row title="Enable Ko-fi support" desc="Master switch for all Ko-fi placements.">
        <Switch
          checked={data.kofi_enabled}
          onCheckedChange={(v) => save({ kofi_enabled: v })}
        />
      </Row>

      <div className="py-5 border-t border-border/40 space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Ko-fi URL
        </Label>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://ko-fi.com/bremondwalks"
            className="bg-navy/40 border-border/60 h-11 text-cream flex-1"
          />
          <button
            type="button"
            onClick={() => save({ kofi_url: url })}
            className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_24px_oklch(0.72_0.18_50/0.5)] transition-all"
          >
            Save URL
          </button>
        </div>
      </div>

      <Row
        title="Show support card in footer"
        desc="A small, unobtrusive footer card across the app."
      >
        <Switch
          checked={data.kofi_footer_enabled}
          onCheckedChange={(v) => save({ kofi_footer_enabled: v })}
        />
      </Row>

      <Row
        title="Show support card on Community page"
        desc="Renders the support card on public, community-facing pages."
      >
        <Switch
          checked={data.kofi_community_enabled}
          onCheckedChange={(v) => save({ kofi_community_enabled: v })}
        />
      </Row>

      <Row
        title="Enable support popup"
        desc="Show a subtle modal once per visitor every 30 days."
      >
        <Switch
          checked={data.kofi_popup_enabled}
          onCheckedChange={(v) => save({ kofi_popup_enabled: v })}
        />
      </Row>

      <div className="py-5 border-t border-border/40 grid md:grid-cols-2 gap-5">
        <div className="space-y-2">
          <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Popup delay (seconds)
          </Label>
          <div className="flex gap-2">
            <Input
              type="number"
              min={0}
              value={delay}
              onChange={(e) => setDelay(Number(e.target.value) || 0)}
              className="bg-navy/40 border-border/60 h-11 text-cream"
            />
            <button
              type="button"
              onClick={() => save({ kofi_popup_delay: delay })}
              className="rounded-full glass border-cream/20 px-4 text-xs text-cream hover:border-primary/40 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Popup button text
          </Label>
          <div className="flex gap-2">
            <Input
              value={btn}
              onChange={(e) => setBtn(e.target.value)}
              className="bg-navy/40 border-border/60 h-11 text-cream"
            />
            <button
              type="button"
              onClick={() => save({ kofi_popup_button_text: btn })}
              className="rounded-full glass border-cream/20 px-4 text-xs text-cream hover:border-primary/40 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>

      <div className="py-5 border-t border-border/40 space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Popup title
        </Label>
        <div className="flex gap-2">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-navy/40 border-border/60 h-11 text-cream flex-1"
          />
          <button
            type="button"
            onClick={() => save({ kofi_popup_title: title })}
            className="rounded-full glass border-cream/20 px-4 text-xs text-cream hover:border-primary/40 transition-colors"
          >
            Save
          </button>
        </div>
      </div>

      <div className="py-5 border-t border-border/40 space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Popup description
        </Label>
        <Textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          rows={3}
          className="bg-navy/40 border-border/60 text-cream"
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => save({ kofi_popup_description: desc })}
            className="rounded-full glass border-cream/20 px-4 py-2 text-xs text-cream hover:border-primary/40 transition-colors"
          >
            Save description
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 border-t border-border/40">
      <div>
        <div className="text-sm text-cream">{title}</div>
        <div className="text-xs text-muted-foreground mt-1 max-w-md">{desc}</div>
      </div>
      {children}
    </div>
  );
}

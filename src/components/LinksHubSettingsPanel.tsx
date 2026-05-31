import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Link2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAppSettings,
  useUpdateAppSettings,
  type AppSettings,
} from "@/hooks/useAppSettings";
import { useAuth } from "@/hooks/useAuth";

type Patch = Partial<Omit<AppSettings, "id" | "updated_at">>;

type LinkKey = "youtube" | "app" | "discord" | "tiktok" | "kofi" | "website";

const LINK_DEFS: { key: LinkKey; title: string; icon: string }[] = [
  { key: "youtube", title: "YouTube", icon: "🎥" },
  { key: "app", title: "App", icon: "📱" },
  { key: "discord", title: "Discord", icon: "💬" },
  { key: "tiktok", title: "TikTok", icon: "📸" },
  { key: "kofi", title: "Ko-fi", icon: "☕" },
  { key: "website", title: "Website", icon: "🌍" },
];

export function LinksHubSettingsPanel() {
  const { isAdmin } = useAuth();
  const { data } = useAppSettings();
  const update = useUpdateAppSettings();

  const [local, setLocal] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!data) return;
    const next: Record<string, string> = {};
    for (const { key } of LINK_DEFS) {
      const urlKey = `${key}_url`;
      const labelKey = `${key}_label`;
      next[urlKey] = (data as any)[urlKey] ?? "";
      next[labelKey] = (data as any)[labelKey] ?? "";
    }
    next["links_hub_public_url"] = (data as any).links_hub_public_url ?? "";
    setLocal(next);
  }, [data]);

  if (!isAdmin || !data) return null;

  async function save(patch: Patch) {
    try {
      await update.mutateAsync({ id: data!.id, ...patch });
      toast.success("Links Hub saved");
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  return (
    <div className="glass-strong rounded-2xl p-6 md:p-8 mt-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center text-primary">
          <Link2 className="h-4 w-4" />
        </div>
        <h3 className="font-display text-xl text-cream">Links Hub Settings</h3>
      </div>
      <p className="text-xs text-muted-foreground max-w-xl mt-1">
        Configure the public Links Hub at{" "}
        <a href="/links" target="_blank" rel="noreferrer" className="text-primary underline-offset-4 hover:underline">
          /links
        </a>{" "}
        — one branded URL for TikTok, YouTube, stickers and QR codes.
      </p>

      <div className="flex items-center justify-between gap-6 py-4 mt-4 border-t border-border/40">
        <div>
          <div className="text-sm text-cream">Enable Links Hub</div>
          <div className="text-xs text-muted-foreground mt-1">
            Master switch — when off, /links shows a placeholder.
          </div>
        </div>
        <Switch
          checked={data.links_enabled}
          onCheckedChange={(v) => save({ links_enabled: v })}
        />
      </div>

      <div className="py-4 border-t border-border/40 space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Links Hub Public URL
        </Label>
        <p className="text-xs text-muted-foreground">
          Used for the QR code, downloaded PNG, canonical URL and share section.
        </p>
        <div className="grid md:grid-cols-[1fr_auto] gap-2">
          <Input
            type="url"
            value={local["links_hub_public_url"] ?? ""}
            onChange={(e) =>
              setLocal((s) => ({ ...s, links_hub_public_url: e.target.value }))
            }
            placeholder="https://app.bremondwalks.com/links"
            className="bg-navy/40 border-border/60 h-10 text-cream"
          />
          <button
            type="button"
            onClick={() =>
              save({ links_hub_public_url: local["links_hub_public_url"] ?? "" } as Patch)
            }
            className="rounded-full bg-primary text-primary-foreground px-5 h-10 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
          >
            Save
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {LINK_DEFS.map(({ key, title, icon }) => {
          const urlKey = `${key}_url`;
          const visibleKey = `${key}_visible`;
          const labelKey = `${key}_label`;
          const visible = (data as any)[visibleKey] as boolean;
          return (
            <div
              key={key}
              className="rounded-xl border border-border/40 bg-navy/30 p-4 md:p-5"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-cream font-medium">
                  <span className="text-lg leading-none">{icon}</span>
                  <span>{title}</span>
                </div>
                <Switch
                  checked={visible}
                  onCheckedChange={(v) => save({ [visibleKey]: v } as Patch)}
                />
              </div>
              <div className="grid md:grid-cols-[1fr_1fr_auto] gap-2">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    URL
                  </Label>
                  <Input
                    type="url"
                    value={local[urlKey] ?? ""}
                    onChange={(e) =>
                      setLocal((s) => ({ ...s, [urlKey]: e.target.value }))
                    }
                    placeholder="https://…"
                    className="bg-navy/40 border-border/60 h-10 text-cream"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    Custom label
                  </Label>
                  <Input
                    value={local[labelKey] ?? ""}
                    onChange={(e) =>
                      setLocal((s) => ({ ...s, [labelKey]: e.target.value }))
                    }
                    className="bg-navy/40 border-border/60 h-10 text-cream"
                  />
                </div>
                <div className="flex md:items-end">
                  <button
                    type="button"
                    onClick={() =>
                      save({
                        [urlKey]: local[urlKey] ?? "",
                        [labelKey]: local[labelKey] ?? "",
                      } as Patch)
                    }
                    className="rounded-full bg-primary text-primary-foreground px-5 h-10 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all w-full md:w-auto"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

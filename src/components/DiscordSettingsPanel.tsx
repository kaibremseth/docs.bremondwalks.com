import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageCircle, Send, ShieldCheck, RefreshCw } from "lucide-react";
import {
  getDiscordSettings,
  updateDiscordSettings,
  testDiscord,
  notifyNewYouTubeUpload,
} from "@/lib/discord.functions";
import { refreshYouTubeFeed } from "@/lib/youtube.functions";

type UpdatePatch = {
  webhook_url?: string | null;
  enabled?: boolean;
  post_planned?: boolean;
  post_completed?: boolean;
  post_youtube_link?: boolean;
  post_youtube_new?: boolean;
};
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/i18n/LanguageProvider";

export function DiscordSettingsPanel() {
  const { isAdmin } = useAuth();
  const { t } = useT();
  const qc = useQueryClient();
  const getFn = useServerFn(getDiscordSettings);
  const updateFn = useServerFn(updateDiscordSettings);
  const testFn = useServerFn(testDiscord);
  const refreshFn = useServerFn(refreshYouTubeFeed);
  const notifyFn = useServerFn(notifyNewYouTubeUpload);

  const { data, isLoading } = useQuery({
    queryKey: ["discord-settings"],
    queryFn: () => getFn(),
    enabled: isAdmin,
  });

  const [webhook, setWebhook] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [postPlanned, setPostPlanned] = useState(true);
  const [postCompleted, setPostCompleted] = useState(true);
  const [postYtLink, setPostYtLink] = useState(true);
  const [postYtNew, setPostYtNew] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!data) return;
    setEnabled(data.enabled);
    setPostPlanned(data.post_planned);
    setPostCompleted(data.post_completed);
    setPostYtLink(data.post_youtube_link);
    setPostYtNew(data.post_youtube_new);
  }, [data]);

  if (!isAdmin) return null;

  async function save(patch: UpdatePatch) {
    setSaving(true);
    try {
      await updateFn({ data: patch });
      await qc.invalidateQueries({ queryKey: ["discord-settings"] });
      toast.success(t("discord.saved"));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function saveWebhook(e: React.FormEvent) {
    e.preventDefault();
    if (!webhook) return;
    await save({ webhook_url: webhook });
    setWebhook("");
  }

  async function runTest() {
    setTesting(true);
    try {
      await testFn();
      toast.success(t("discord.testSent"));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setTesting(false);
    }
  }

  async function runRefresh() {
    setRefreshing(true);
    try {
      const result = await refreshFn();
      await qc.invalidateQueries({ queryKey: ["youtube"] });
      const latest = result.videos?.[0];
      if (latest) {
        // Server-side dedupe via last_seen_video_id ensures we only post truly new uploads.
        await notifyFn({
          data: {
            id: latest.id,
            title: latest.title,
            url: latest.url,
            thumbnail: latest.thumbnail ?? null,
            publishedAt: latest.publishedAt ?? null,
          },
        });
      }
      toast.success(
        latest
          ? `Refreshed · latest: ${latest.title.slice(0, 60)}`
          : "Refreshed YouTube feed",
      );
    } catch (err) {
      toast.error(`YouTube refresh failed: ${(err as Error).message}`);
    } finally {
      setRefreshing(false);
    }
  }


  return (
    <div className="glass-strong rounded-2xl p-6 md:p-8 mt-6">
      <div className="flex items-center gap-3 mb-1">
        <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 grid place-items-center text-primary">
          <MessageCircle className="h-4 w-4" />
        </div>
        <h3 className="font-display text-xl text-cream">{t("discord.title")}</h3>
      </div>
      <p className="text-xs text-muted-foreground max-w-xl mt-1">
        {t("discord.sub")}
      </p>

      <form onSubmit={saveWebhook} className="mt-6 space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {t("discord.webhook")}
        </Label>
        {data?.hasWebhook && (
          <div className="flex items-center gap-2 text-[11px] text-primary">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {t("discord.connected")} · {data.webhookMasked}
            </span>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            type="url"
            placeholder="https://discord.com/api/webhooks/…"
            value={webhook}
            onChange={(e) => setWebhook(e.target.value)}
            className="bg-navy/40 border-border/60 h-11 text-cream flex-1"
          />
          <button
            type="submit"
            disabled={saving || !webhook}
            className="rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-medium hover:shadow-[0_0_24px_oklch(0.72_0.18_50/0.5)] transition-all disabled:opacity-60"
          >
            {saving ? t("common.saving") : t("discord.saveWebhook")}
          </button>
        </div>
        <p className="text-[11px] text-muted-foreground">{t("discord.webhookHint")}</p>
      </form>

      <div className="mt-6 border-t border-border/40 pt-4">
        <div className="flex items-center justify-between py-3">
          <div>
            <div className="text-sm text-cream">{t("discord.enable")}</div>
            <div className="text-xs text-muted-foreground mt-1">
              {t("discord.enableDesc")}
            </div>
          </div>
          <Switch
            checked={enabled}
            onCheckedChange={(v) => {
              setEnabled(v);
              save({ enabled: v });
            }}
          />
        </div>

        <Toggle
          label={t("discord.postPlanned")}
          desc={t("discord.postPlannedDesc")}
          value={postPlanned}
          onChange={(v) => {
            setPostPlanned(v);
            save({ post_planned: v });
          }}
        />
        <Toggle
          label={t("discord.postCompleted")}
          desc={t("discord.postCompletedDesc")}
          value={postCompleted}
          onChange={(v) => {
            setPostCompleted(v);
            save({ post_completed: v });
          }}
        />
        <Toggle
          label={t("discord.postYtLink")}
          desc={t("discord.postYtLinkDesc")}
          value={postYtLink}
          onChange={(v) => {
            setPostYtLink(v);
            save({ post_youtube_link: v });
          }}
        />
        <Toggle
          label={t("discord.postYtNew")}
          desc={t("discord.postYtNewDesc")}
          value={postYtNew}
          onChange={(v) => {
            setPostYtNew(v);
            save({ post_youtube_new: v });
          }}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="text-[11px] text-muted-foreground">
          {isLoading ? t("common.loading") : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-full glass border-cream/20 px-4 py-2 text-xs text-cream hover:border-primary/40 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing…" : "Refresh YouTube Feed"}
          </button>
          <button
            type="button"
            onClick={runTest}
            disabled={testing || !data?.hasWebhook}
            className="inline-flex items-center gap-2 rounded-full glass border-cream/20 px-4 py-2 text-xs text-cream hover:border-primary/40 transition-colors disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {testing ? t("discord.sending") : t("discord.sendTest")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Toggle({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 border-t border-border/40">
      <div>
        <div className="text-sm text-cream">{label}</div>
        <div className="text-xs text-muted-foreground mt-1 max-w-md">{desc}</div>
      </div>
      <Switch checked={value} onCheckedChange={onChange} />
    </div>
  );
}

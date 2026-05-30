import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSelector } from "@/components/LanguageSelector";
import { DiscordSettingsPanel } from "@/components/DiscordSettingsPanel";
import { SupportSettingsPanel } from "@/components/SupportSettingsPanel";
import { LinksHubSettingsPanel } from "@/components/LinksHubSettingsPanel";
import { useT } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [{ title: "Settings — BremondWalks" }],
  }),
  component: Settings,
});

function Row({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-6 py-5 border-b border-border/40 last:border-0">
      <div>
        <div className="text-sm text-cream">{title}</div>
        <div className="text-xs text-muted-foreground mt-1 max-w-md">{description}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Settings() {
  const { t } = useT();
  return (
    <div>
      <PageHeader
        eyebrow={t("settings.eyebrow")}
        title={t("settings.title")}
        subtitle={t("settings.sub")}
      />

      <div className="grid lg:grid-cols-3 gap-6 animate-fade-up">
        <div className="lg:col-span-2 glass-strong rounded-2xl p-6 md:p-8">
          <h3 className="font-display text-xl text-cream mb-2">{t("settings.brand")}</h3>
          <div className="grid md:grid-cols-2 gap-5 mt-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                {t("settings.channelName")}
              </Label>
              <Input defaultValue="BremondWalks" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                {t("settings.tagline")}
              </Label>
              <Input defaultValue="4K Walking Tours Across Europe" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </div>
          </div>

          <h3 className="font-display text-xl text-cream mt-10 mb-2">{t("settings.preferences")}</h3>
          <div>
            <Row title={t("settings.language")} description={t("settings.languageDesc")}>
              <LanguageSelector />
            </Row>
            <Row
              title={t("settings.cinematicMode")}
              description={t("settings.cinematicModeDesc")}
            >
              <Switch defaultChecked />
            </Row>
            <Row
              title={t("settings.uploadNotif")}
              description={t("settings.uploadNotifDesc")}
            >
              <Switch defaultChecked />
            </Row>
            <Row
              title={t("settings.autoArchive")}
              description={t("settings.autoArchiveDesc")}
            >
              <Switch />
            </Row>
            <Row
              title={t("settings.weatherSync")}
              description={t("settings.weatherSyncDesc")}
            >
              <Switch defaultChecked />
            </Row>
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass rounded-2xl p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {t("settings.storage")}
            </div>
            <div className="font-display text-3xl text-cream mt-2">128 GB</div>
            <div className="text-[11px] text-muted-foreground">
              {t("settings.storageUsed", { total: "500 GB" })}
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-navy/60 overflow-hidden">
              <div className="h-full w-1/4 bg-gradient-to-r from-primary/60 to-primary" />
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {t("settings.tier")}
            </div>
            <div className="font-display text-2xl text-cream mt-2">{t("settings.tierName")}</div>
            <p className="text-xs text-muted-foreground mt-2">{t("settings.tierBody")}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 glass-strong rounded-2xl p-6 md:p-8 animate-fade-up">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-display text-xl text-cream">{t("tips.manage")}</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md">
              {t("tips.manageDesc")}
            </p>
          </div>
          <a
            href="/tips"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
          >
            {t("tips.openLibrary")}
          </a>
        </div>
      </div>

      <div className="mt-6 glass-strong rounded-2xl p-6 md:p-8 animate-fade-up">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-display text-xl text-cream">{t("settings.atmosphere")}</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-md">
              {t("settings.atmosphereDesc")}
            </p>
          </div>
          <a
            href="/atmosphere"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
          >
            {t("settings.openAtmosphere")}
          </a>
        </div>
      </div>

      <DiscordSettingsPanel />

      <SupportSettingsPanel />

      <LinksHubSettingsPanel />
    </div>
  );
}


import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  return (
    <div>
      <PageHeader
        eyebrow="Studio"
        title="Settings"
        subtitle="Tune your creator studio — brand, uploads, notifications."
      />

      <div className="grid lg:grid-cols-3 gap-6 animate-fade-up">
        <div className="lg:col-span-2 glass-strong rounded-2xl p-6 md:p-8">
          <h3 className="font-display text-xl text-cream mb-2">Brand</h3>
          <div className="grid md:grid-cols-2 gap-5 mt-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Channel name</Label>
              <Input defaultValue="BremondWalks" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Tagline</Label>
              <Input defaultValue="4K Walking Tours Across Europe" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </div>
          </div>

          <h3 className="font-display text-xl text-cream mt-10 mb-2">Preferences</h3>
          <div>
            <Row
              title="Cinematic mode"
              description="Letterbox previews, grain overlay, dimmed UI chrome during playback."
            >
              <Switch defaultChecked />
            </Row>
            <Row
              title="Upload notifications"
              description="Get a gentle ping when a new 4K render finishes processing."
            >
              <Switch defaultChecked />
            </Row>
            <Row
              title="Auto-archive completed tours"
              description="Move tours to the archive 7 days after upload."
            >
              <Switch />
            </Row>
            <Row
              title="Weather sync"
              description="Pull live weather for upcoming destinations."
            >
              <Switch defaultChecked />
            </Row>
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass rounded-2xl p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Storage
            </div>
            <div className="font-display text-3xl text-cream mt-2">128 GB</div>
            <div className="text-[11px] text-muted-foreground">of 500 GB used</div>
            <div className="mt-3 h-1.5 rounded-full bg-navy/60 overflow-hidden">
              <div className="h-full w-1/4 bg-gradient-to-r from-primary/60 to-primary" />
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Tier
            </div>
            <div className="font-display text-2xl text-cream mt-2">Creator · Pro</div>
            <p className="text-xs text-muted-foreground mt-2">
              4K rendering, unlimited European archives, priority uploads.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

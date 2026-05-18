import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UploadCloud, Youtube, MapPin, Calendar, Footprints, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/add")({
  head: () => ({
    meta: [
      { title: "Add Tour — BremondWalks" },
      { name: "description", content: "Plan or log a new walking tour." },
    ],
  }),
  component: AddTour,
});

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground flex items-center gap-1.5">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </Label>
      {children}
    </div>
  );
}

function AddTour() {
  const [status, setStatus] = useState("Planned");

  return (
    <div>
      <PageHeader
        eyebrow="New entry"
        title="Add a tour"
        subtitle="Capture a planned walk or archive a completed one."
      />

      <form
        className="grid lg:grid-cols-3 gap-6 animate-fade-up"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Tour saved to your archive.");
        }}
      >
        <div className="lg:col-span-2 glass-strong rounded-2xl p-6 md:p-8 space-y-5">
          <Field label="Tour title">
            <Input
              placeholder="e.g. Prague Bridges After Midnight"
              className="bg-navy/40 border-border/60 h-11 text-cream"
            />
          </Field>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="Date" icon={Calendar}>
              <Input type="date" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
            <Field label="Status">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="bg-navy/40 border-border/60 h-11 text-cream">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planned">Planned</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="City" icon={MapPin}>
              <Input placeholder="Prague" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
            <Field label="Country">
              <Input placeholder="Czechia" className="bg-navy/40 border-border/60 h-11 text-cream" />
            </Field>
          </div>

          <Field label="Notes">
            <Textarea
              rows={4}
              placeholder="Route, atmosphere, what makes this walk special…"
              className="bg-navy/40 border-border/60 text-cream resize-none"
            />
          </Field>

          {status === "Completed" && (
            <div className="grid md:grid-cols-3 gap-5 pt-2 animate-fade-up">
              <Field label="YouTube link" icon={Youtube}>
                <Input
                  placeholder="https://youtube.com/…"
                  className="bg-navy/40 border-border/60 h-11 text-cream"
                />
              </Field>
              <Field label="Distance (km)" icon={Footprints}>
                <Input type="number" step="0.1" placeholder="6.8" className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
              <Field label="Duration (min)" icon={Clock}>
                <Input type="number" placeholder="92" className="bg-navy/40 border-border/60 h-11 text-cream" />
              </Field>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              className="rounded-full px-5 py-2.5 text-sm text-cream/80 hover:text-cream transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.5)] transition-all"
            >
              Save tour
            </button>
          </div>
        </div>

        {/* Upload */}
        <div className="space-y-5">
          <div className="glass rounded-2xl p-6">
            <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Thumbnail
            </Label>
            <label className="mt-3 group flex flex-col items-center justify-center aspect-[4/3] rounded-xl border border-dashed border-border/60 bg-navy/40 hover:border-primary/50 hover:bg-navy/60 transition-colors cursor-pointer">
              <div className="h-12 w-12 rounded-full bg-primary/10 border border-primary/20 grid place-items-center mb-3 group-hover:bg-primary/20 transition-colors">
                <UploadCloud className="h-5 w-5 text-primary" />
              </div>
              <div className="text-sm text-cream">Drop a still here</div>
              <div className="text-[11px] text-muted-foreground mt-1">
                4K JPG or PNG · 16:9
              </div>
              <input type="file" className="hidden" accept="image/*" />
            </label>
          </div>

          <div className="glass rounded-2xl p-6">
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Filming tip
            </div>
            <p className="mt-2 text-sm text-cream/80 leading-relaxed">
              Shoot between <span className="text-primary">21:30 and 23:00</span> —
              ember street lamps warm the navy sky, foot traffic thins, and
              cobblestones reflect the right way.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

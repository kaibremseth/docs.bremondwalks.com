import { Link } from "@tanstack/react-router";
import { Lightbulb } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFilmingTips } from "@/hooks/useFilmingTips";

const NONE = "__none__";

export function FilmingTipPicker({
  tipId,
  custom,
  onChange,
}: {
  tipId: string | null;
  custom: string;
  onChange: (v: { tipId: string | null; custom: string }) => void;
}) {
  const { data: tips = [], isLoading } = useFilmingTips();
  const selected = tips.find((t) => t.id === tipId) ?? null;

  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground flex items-center gap-1.5">
          <Lightbulb className="h-3 w-3 text-primary" />
          Filming tip
        </div>
        <Link to="/tips" className="text-[10px] uppercase tracking-[0.2em] text-primary hover:text-primary/80">
          Manage
        </Link>
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Pick from library
        </Label>
        <Select
          value={tipId ?? NONE}
          onValueChange={(v) => onChange({ tipId: v === NONE ? null : v, custom })}
          disabled={isLoading}
        >
          <SelectTrigger className="bg-navy/40 border-border/60 h-11 text-cream">
            <SelectValue placeholder={isLoading ? "Loading tips…" : "No tip"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>No tip</SelectItem>
            {tips.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!isLoading && tips.length === 0 && (
          <p className="text-[11px] text-muted-foreground">
            No tips yet.{" "}
            <Link to="/tips" className="text-primary hover:underline">
              Create one
            </Link>
            .
          </p>
        )}
        {selected && (
          <p className="text-xs text-cream/70 leading-relaxed mt-2">{selected.description}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Or write a custom tip for this walk
        </Label>
        <Textarea
          rows={3}
          value={custom}
          onChange={(e) => onChange({ tipId, custom: e.target.value })}
          placeholder="Optional — overrides the library tip."
          className="bg-navy/40 border-border/60 text-cream resize-none"
        />
      </div>
    </div>
  );
}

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
import { useT } from "@/i18n/LanguageProvider";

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
  const { t } = useT();
  const { data: tips = [], isLoading } = useFilmingTips();
  const selected = tips.find((tip) => tip.id === tipId) ?? null;

  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground flex items-center gap-1.5">
          <Lightbulb className="h-3 w-3 text-primary" />
          {t("tips.picker.label")}
        </div>
        <Link to="/tips" className="text-[10px] uppercase tracking-[0.2em] text-primary hover:text-primary/80">
          {t("tips.manage")}
        </Link>
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {t("tips.picker.pick")}
        </Label>
        <Select
          value={tipId ?? NONE}
          onValueChange={(v) => onChange({ tipId: v === NONE ? null : v, custom })}
          disabled={isLoading}
        >
          <SelectTrigger className="bg-navy/40 border-border/60 h-11 text-cream">
            <SelectValue placeholder={isLoading ? t("tips.picker.loading") : t("tips.picker.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("tips.picker.none")}</SelectItem>
            {tips.map((tip) => (
              <SelectItem key={tip.id} value={tip.id}>
                {tip.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!isLoading && tips.length === 0 && (
          <p className="text-[11px] text-muted-foreground">
            {t("tips.picker.emptyHint")}{" "}
            <Link to="/tips" className="text-primary hover:underline">
              {t("tips.picker.createOne")}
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
          {t("tips.picker.custom")}
        </Label>
        <Textarea
          rows={3}
          value={custom}
          onChange={(e) => onChange({ tipId, custom: e.target.value })}
          placeholder={t("tips.picker.customPlaceholder")}
          className="bg-navy/40 border-border/60 text-cream resize-none"
        />
      </div>
    </div>
  );
}

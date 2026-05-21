import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Lightbulb, Shuffle } from "lucide-react";
import { useFilmingTips } from "@/hooks/useFilmingTips";
import { useT } from "@/i18n/LanguageProvider";

export function RandomFilmingTip() {
  const { t } = useT();
  const { data: tips = [], isLoading } = useFilmingTips();

  const tip = useMemo(() => {
    if (tips.length === 0) return null;
    return tips[Math.floor(Math.random() * tips.length)];
  }, [tips]);

  if (isLoading) {
    return (
      <div className="rounded-2xl glass p-6 animate-pulse">
        <div className="h-3 w-24 rounded bg-cream/10" />
        <div className="mt-4 h-5 w-2/3 rounded bg-cream/10" />
        <div className="mt-2 h-3 w-full rounded bg-cream/10" />
      </div>
    );
  }

  if (!tip) {
    return (
      <div className="rounded-2xl glass p-6 text-center">
        <Lightbulb className="h-7 w-7 text-primary/70 mx-auto mb-2" />
        <div className="text-sm text-cream">{t("tips.randomEmptyTitle")}</div>
        <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
          {t("tips.randomEmptyBody")}
        </p>
        <Link
          to="/tips"
          className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-primary hover:text-primary/80"
        >
          {t("tips.addATip")}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl glass p-6 ambient-shadow relative overflow-hidden">
      <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-primary/90">
          <span className="flex items-center gap-1.5">
            <Shuffle className="h-3 w-3" /> {t("tips.tipOfTheDay")}
          </span>
          {tip.category && <span className="text-muted-foreground">{tip.category}</span>}
        </div>
        <h3 className="font-display text-2xl text-cream mt-3 leading-tight">{tip.title}</h3>
        <p className="mt-2 text-sm text-cream/75 leading-relaxed line-clamp-4">{tip.description}</p>
        <Link
          to="/tips"
          className="mt-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-primary hover:text-primary/80"
        >
          {t("tips.browseAll")}
        </Link>
      </div>
    </div>
  );
}

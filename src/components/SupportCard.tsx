import { Heart } from "lucide-react";
import { useAppSettings } from "@/hooks/useAppSettings";

/**
 * Subtle support card for public/community-facing pages.
 * Renders only when both kofi_enabled and kofi_community_enabled are true.
 */
export function SupportCard() {
  const { data } = useAppSettings();
  if (!data?.kofi_enabled || !data.kofi_community_enabled || !data.kofi_url) return null;

  return (
    <div className="mt-10 glass-strong rounded-2xl p-6 md:p-8 animate-fade-up">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center text-primary shrink-0">
            <Heart className="h-4 w-4" />
          </div>
          <div>
            <div className="font-display text-lg text-cream">Support BremondWalks</div>
            <p className="text-xs text-muted-foreground mt-1 max-w-md leading-relaxed">
              Enjoying the walks? Support future filming and travel on Ko-fi.
            </p>
          </div>
        </div>
        <a
          href={data.kofi_url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all whitespace-nowrap"
        >
          Support the Project
        </a>
      </div>
    </div>
  );
}

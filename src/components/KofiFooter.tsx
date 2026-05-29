import { ExternalLink, Heart } from "lucide-react";
import { useAppSettings } from "@/hooks/useAppSettings";

export function KofiFooter() {
  const { data } = useAppSettings();
  if (!data?.kofi_enabled || !data.kofi_footer_enabled || !data.kofi_url) return null;

  return (
    <footer className="mt-12 border-t border-border/40 px-3 sm:px-4 md:px-8 py-6">
      <div className="max-w-[1500px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Support the project
          </div>
          <div className="text-sm text-cream/90 mt-1">
            Help support future walks and filming.
          </div>
        </div>
        <a
          href={data.kofi_url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-full glass border-cream/20 px-4 py-2 text-xs text-cream hover:border-primary/50 hover:text-primary transition-colors"
        >
          <Heart className="h-3.5 w-3.5 text-primary" />
          <span>Ko-fi</span>
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
      </div>
    </footer>
  );
}

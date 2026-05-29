import { useEffect, useState } from "react";
import { X, Heart } from "lucide-react";
import { useAppSettings } from "@/hooks/useAppSettings";

const STORAGE_KEY = "bw_kofi_popup_dismissed_at";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function KofiPopup() {
  const { data } = useAppSettings();
  const [open, setOpen] = useState(false);

  const enabled =
    !!data?.kofi_enabled && !!data?.kofi_popup_enabled && !!data?.kofi_url;
  const delaySeconds = Math.max(0, data?.kofi_popup_delay ?? 60);

  useEffect(() => {
    if (!enabled) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const last = Number(raw);
        if (Number.isFinite(last) && Date.now() - last < THIRTY_DAYS_MS) return;
      }
    } catch {
      // localStorage unavailable — fall through and show
    }
    const id = window.setTimeout(() => setOpen(true), delaySeconds * 1000);
    return () => window.clearTimeout(id);
  }, [enabled, delaySeconds]);

  function dismiss() {
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  if (!enabled || !open || !data) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kofi-popup-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-fade-up"
    >
      <div
        className="relative w-full max-w-md glass-strong rounded-2xl p-6 md:p-7 border border-border/60 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute top-3 right-3 h-8 w-8 grid place-items-center rounded-full text-muted-foreground hover:text-cream hover:bg-cream/5 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center text-primary shrink-0">
            <Heart className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3
              id="kofi-popup-title"
              className="font-display text-lg text-cream leading-tight"
            >
              {data.kofi_popup_title}
            </h3>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
              {data.kofi_popup_description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex items-center justify-center rounded-full px-4 py-2 text-xs text-muted-foreground hover:text-cream transition-colors"
          >
            Maybe Later
          </button>
          <a
            href={data.kofi_url}
            target="_blank"
            rel="noreferrer noopener"
            onClick={dismiss}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
          >
            {data.kofi_popup_button_text}
          </a>
        </div>
      </div>
    </div>
  );
}

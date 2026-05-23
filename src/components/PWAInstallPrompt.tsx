import { useEffect, useState } from "react";
import { Download, X, Share, MoreVertical } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "bw-pwa-install-dismissed";

function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    // @ts-expect-error iOS-only
    window.navigator.standalone === true
  );
}

function isInIframe() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
}

function isAndroid() {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent);
}

function isMobile() {
  return isIOS() || isAndroid();
}

export function PWAInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isInIframe() || isStandalone()) return;
    if (localStorage.getItem(DISMISS_KEY)) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    // Always show on mobile, even without beforeinstallprompt (iOS Safari, etc.)
    if (isMobile()) {
      setVisible(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
      setVisible(false);
      return;
    }
    setExpanded(true);
  };

  const ios = isIOS();
  const android = isAndroid();

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:max-w-sm rounded-xl border border-border/60 bg-background/95 backdrop-blur p-4 shadow-2xl">
      <button
        onClick={dismiss}
        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3">
        <div className="grid place-items-center h-9 w-9 rounded-full bg-primary/20 text-primary shrink-0">
          <Download className="h-4 w-4" />
        </div>
        <div className="min-w-0 pr-4">
          <p className="text-sm font-semibold text-foreground">Install BremondWalks</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Add to your home screen for a faster, app-like experience.
          </p>

          {deferred && !expanded && (
            <button
              onClick={install}
              className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" />
              Install
            </button>
          )}

          {(!deferred || expanded) && (
            <div className="mt-3 space-y-2 text-xs text-muted-foreground">
              {(ios || (!android && !deferred)) && (
                <div className="flex items-start gap-2">
                  <Share className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <p>
                    <span className="font-medium text-foreground">iPhone:</span> open in Safari →
                    Share → Add to Home Screen
                  </p>
                </div>
              )}
              {(android || (!ios && !deferred)) && (
                <div className="flex items-start gap-2">
                  <MoreVertical className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <p>
                    <span className="font-medium text-foreground">Android:</span> open in Chrome →
                    Menu → Install app
                  </p>
                </div>
              )}
            </div>
          )}

          {!expanded && deferred && (
            <button
              onClick={() => setExpanded(true)}
              className="mt-2 text-[11px] text-muted-foreground underline hover:text-foreground"
            >
              Show manual instructions
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

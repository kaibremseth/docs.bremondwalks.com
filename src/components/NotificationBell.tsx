import { Bell, Plus, CheckCircle2, Trash2, Clock } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useNotifications, type NotificationKind } from "@/hooks/useNotifications";
import { useT } from "@/i18n/LanguageProvider";

function iconFor(kind: NotificationKind) {
  switch (kind) {
    case "tour_added":
      return <Plus className="h-3.5 w-3.5" />;
    case "tour_completed":
      return <CheckCircle2 className="h-3.5 w-3.5" />;
    case "tour_deleted":
      return <Trash2 className="h-3.5 w-3.5" />;
    case "tour_reminder":
      return <Clock className="h-3.5 w-3.5" />;
  }
}

export function NotificationBell() {
  const { notifications, unreadCount, markAllRead, clearAll } = useNotifications();
  const { t } = useT();

  const timeAgo = (ts: number) => {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return t("notif.time.now");
    if (s < 3600) return t("notif.time.min", { n: Math.floor(s / 60) });
    if (s < 86400) return t("notif.time.hr", { n: Math.floor(s / 3600) });
    return t("notif.time.day", { n: Math.floor(s / 86400) });
  };

  return (
    <Popover
      onOpenChange={(open) => {
        if (open && unreadCount > 0) markAllRead();
      }}
    >
      <PopoverTrigger asChild>
        <button
          className="relative h-9 w-9 grid place-items-center rounded-full glass hover:border-primary/40 transition-colors"
          aria-label={
            unreadCount > 0
              ? t("notif.unreadAria", { n: unreadCount })
              : t("notif.label")
          }
        >
          <Bell className="h-4 w-4 text-cream/80" />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--ember)]" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 p-0 glass-strong border-border/60 bg-ink/95 text-cream"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            {t("notif.label")}
          </div>
          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-primary transition-colors"
            >
              {t("notif.clear")}
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted-foreground">
              {t("notif.empty")}
            </div>
          ) : (
            <ul className="divide-y divide-border/30">
              {notifications.map((n) => (
                <li key={n.id} className="px-4 py-3 flex gap-3">
                  <div className="h-7 w-7 shrink-0 rounded-full bg-primary/10 border border-primary/20 grid place-items-center text-primary">
                    {iconFor(n.kind)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-cream truncate">{n.title}</div>
                    <div className="text-xs text-muted-foreground line-clamp-2">
                      {n.body}
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70 mt-1">
                      {timeAgo(n.createdAt)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

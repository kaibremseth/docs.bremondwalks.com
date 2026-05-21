import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTours } from "@/hooks/useTours";

export type NotificationKind =
  | "tour_added"
  | "tour_completed"
  | "tour_deleted"
  | "tour_reminder";

export type Notification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
};

type Ctx = {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (n: Omit<Notification, "id" | "createdAt" | "read"> & { id?: string }) => void;
  markAllRead: () => void;
  clearAll: () => void;
};

const NotificationsContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "bremondwalks:notifications";
const MAX = 30;

function load(): Notification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Notification[];
  } catch {
    return [];
  }
}

function save(items: Notification[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* ignore quota */
  }
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    setNotifications(load());
  }, []);

  const addNotification = useCallback<Ctx["addNotification"]>((n) => {
    setNotifications((prev) => {
      // dedupe by explicit id (for reminders)
      if (n.id && prev.some((p) => p.id === n.id)) return prev;
      const item: Notification = {
        id: n.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        kind: n.kind,
        title: n.title,
        body: n.body,
        createdAt: Date.now(),
        read: false,
      };
      const next = [item, ...prev].slice(0, MAX);
      save(next);
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => {
      if (prev.every((n) => n.read)) return prev;
      const next = prev.map((n) => ({ ...n, read: true }));
      save(next);
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    save([]);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo(
    () => ({ notifications, unreadCount, addNotification, markAllRead, clearAll }),
    [notifications, unreadCount, addNotification, markAllRead, clearAll],
  );

  return (
    <NotificationsContext.Provider value={value}>
      <ReminderWatcher />
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}

// Scans upcoming tours and emits a reminder for any tour within 7 days.
// Reminders are deduped via stable id "reminder:<tourId>".
function ReminderWatcher() {
  const { data } = useTours();
  const ctx = useContext(NotificationsContext);

  useEffect(() => {
    if (!ctx || !data) return;
    const now = Date.now();
    const horizon = 7 * 24 * 60 * 60 * 1000;
    for (const t of data.upcoming) {
      const when = new Date(t.date).getTime();
      if (isNaN(when)) continue;
      const diff = when - now;
      if (diff > 0 && diff <= horizon) {
        const days = Math.max(1, Math.ceil(diff / (24 * 60 * 60 * 1000)));
        ctx.addNotification({
          id: `reminder:${t.id}`,
          kind: "tour_reminder",
          title: `Snart: ${t.city}`,
          body: `${t.title} om ${days} dag${days === 1 ? "" : "er"}.`,
        });
      }
    }
  }, [data, ctx]);

  return null;
}

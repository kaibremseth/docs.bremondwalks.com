import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { NotificationsProvider } from "@/hooks/useNotifications";
import { LanguageProvider, useT } from "@/i18n/LanguageProvider";
import { LanguageSelector } from "@/components/LanguageSelector";
import { GlobalSearch } from "@/components/GlobalSearch";
import { LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <LanguageProvider>
      <NotificationsProvider>
        <SidebarProvider defaultOpen>
          <div className="min-h-screen flex w-full bg-background">
            <AppSidebar />
            <SidebarInset className="bg-transparent min-w-0">
              <AppHeader />
              <main className="relative px-3 sm:px-4 md:px-8 py-5 md:py-10 max-w-[1500px] w-full mx-auto overflow-x-hidden">
                <Outlet />
              </main>
            </SidebarInset>
          </div>
        </SidebarProvider>
      </NotificationsProvider>
    </LanguageProvider>
  );
}

function AppHeader() {
  const { isAdmin, user, signOut } = useAuth();
  const { t } = useT();
  return (
    <header className="sticky top-0 z-30 h-14 flex items-center gap-2 px-3 md:px-6 border-b border-border/40 glass-strong">
      <SidebarTrigger className="text-cream/80 hover:text-primary" />
      <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
        <span className="uppercase tracking-[0.25em]">Bremondwalks</span>
        <span className="text-primary/60">·</span>
        <span>{isAdmin ? t("top.creatorStudio") : t("top.visitor")}</span>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs text-muted-foreground w-64">
          <Search className="h-3.5 w-3.5" />
          <input
            className="bg-transparent outline-none flex-1 text-cream placeholder:text-muted-foreground"
            placeholder={t("top.search")}
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-border/60 text-muted-foreground">
            ⌘K
          </kbd>
        </div>
        <LanguageSelector />
        <NotificationBell />
        {user ? (
          <button
            onClick={() => signOut()}
            title={t("top.signOut")}
            className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs text-cream hover:border-primary/40 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("top.signOut")}</span>
          </button>
        ) : (
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{t("top.signIn")}</span>
          </Link>
        )}
        <div className="hidden sm:grid h-9 w-9 rounded-full bg-gradient-to-br from-primary to-primary/40 place-items-center text-primary-foreground text-xs font-semibold">
          {user ? user.email?.[0]?.toUpperCase() ?? "B" : "B"}
        </div>
      </div>
    </header>
  );
}

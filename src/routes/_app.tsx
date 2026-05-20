import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Bell, Search, LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const { isAdmin, user, signOut } = useAuth();
  return (
    <SidebarProvider defaultOpen>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <SidebarInset className="bg-transparent">
          <header className="sticky top-0 z-30 h-14 flex items-center gap-3 px-4 md:px-6 border-b border-border/40 glass-strong">
            <SidebarTrigger className="text-cream/80 hover:text-primary" />
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
              <span className="uppercase tracking-[0.25em]">Bremondwalks</span>
              <span className="text-primary/60">·</span>
              <span>{isAdmin ? "Creator Studio" : "Visitor"}</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden md:flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs text-muted-foreground w-64">
                <Search className="h-3.5 w-3.5" />
                <input
                  className="bg-transparent outline-none flex-1 text-cream placeholder:text-muted-foreground"
                  placeholder="Search cities, tours…"
                />
                <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-border/60 text-muted-foreground">
                  ⌘K
                </kbd>
              </div>
              <button className="relative h-9 w-9 grid place-items-center rounded-full glass hover:border-primary/40 transition-colors">
                <Bell className="h-4 w-4 text-cream/80" />
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--ember)]" />
              </button>
              {user ? (
                <button
                  onClick={() => signOut()}
                  title="Logg ut"
                  className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs text-cream hover:border-primary/40 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logg ut</span>
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Logg inn</span>
                </Link>
              )}
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-primary/40 grid place-items-center text-primary-foreground text-xs font-semibold">
                {user ? user.email?.[0]?.toUpperCase() ?? "B" : "B"}
              </div>
            </div>
          </header>
          <main className="relative px-4 md:px-8 py-6 md:py-10 max-w-[1500px] w-full mx-auto">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

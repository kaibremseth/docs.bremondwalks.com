import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  LayoutDashboard,
  CalendarClock,
  Film,
  Plus,
  MapPin,
  BarChart3,
  Settings,
  Footprints,
  Lightbulb,
  Youtube,
  ImageIcon,
  Clapperboard,
  Smartphone,
  Route as RouteIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

import { useAuth } from "@/hooks/useAuth";
import { useTours } from "@/hooks/useTours";
import { useT } from "@/i18n/LanguageProvider";

const baseItems = [
  { key: "nav.dashboard", url: "/", icon: LayoutDashboard, adminOnly: false },
  { key: "nav.upcoming", url: "/upcoming", icon: CalendarClock, adminOnly: false },
  { key: "nav.completed", url: "/completed", icon: Film, adminOnly: false },
  { key: "nav.add", url: "/add", icon: Plus, adminOnly: true },
  { key: "nav.cities", url: "/cities", icon: MapPin, adminOnly: false },
  { key: "nav.videos", url: "/videos", icon: Youtube, adminOnly: false },
  { key: "nav.tips", url: "/tips", icon: Lightbulb, adminOnly: false },
  { key: "nav.thumbnailGenerator", url: "/thumbnail-generator", icon: ImageIcon, adminOnly: true },
  { key: "nav.outroGenerator", url: "/outro-generator", icon: Clapperboard, adminOnly: true },
  { key: "nav.shortsGenerator", url: "/shorts-generator", icon: Smartphone, adminOnly: true },
  { key: "nav.tripPlanner", url: "/trip-planner", icon: RouteIcon, adminOnly: true },
  { key: "nav.statistics", url: "/statistics", icon: BarChart3, adminOnly: false },
  { key: "nav.settings", url: "/settings", icon: Settings, adminOnly: true },
];

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { isAdmin } = useAuth();
  const { data } = useTours();
  const { t } = useT();
  const nextWalk = data?.upcoming?.[0];
  const items = baseItems.filter((i) => !i.adminOnly || isAdmin);

  const closeMobile = () => {
    if (isMobile) setOpenMobile(false);
  };

  // Close mobile sidebar when route changes (programmatic nav, back button, etc.)
  useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [path, isMobile, setOpenMobile]);

  return (
    <Sidebar collapsible="icon" className="border-r border-border/40">
      <SidebarHeader className="px-4 pt-6 pb-4">
        <Link to="/" className="flex items-center gap-3 group" onClick={closeMobile}>
          <div className="relative h-9 w-9 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center group-hover:bg-primary/25 transition-colors">
            <Footprints className="h-4 w-4 text-primary" />
            <div className="absolute inset-0 rounded-lg bg-primary/20 blur-md -z-10" />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-display text-base tracking-wide text-cream">
                BREMOND<span className="text-primary">WALKS</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                4K Tours · Europe
              </div>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            {t("nav.studio")}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active =
                  item.url === "/" ? path === "/" : path.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.key}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className="h-10 rounded-lg data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:border data-[active=true]:border-primary/30 hover:bg-accent/40 transition-all"
                    >
                      <Link to={item.url} className="flex items-center gap-3" onClick={closeMobile}>
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <span className="text-sm tracking-wide">
                            {t(item.key)}
                          </span>
                        )}
                        {active && !collapsed && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--ember)]" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {!collapsed && nextWalk && (
        <SidebarFooter className="px-4 pb-6">
          <div className="glass rounded-xl p-4 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 h-24 w-24 rounded-full bg-primary/30 blur-2xl" />
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              {t("nav.nextWalk")}
            </div>
            <div className="font-display text-lg mt-1 text-cream">{nextWalk.city}</div>
            <div className="text-xs text-muted-foreground">
              {new Date(nextWalk.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · {nextWalk.country}
            </div>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}

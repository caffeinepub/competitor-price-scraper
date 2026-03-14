import { Toaster } from "@/components/ui/sonner";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  Home,
  PlusCircle,
  Table2,
  TrendingUp,
} from "lucide-react";
import type { ReactNode } from "react";
import { useSeedData } from "../hooks/useQueries";

const navItems = [
  { to: "/", icon: Home, label: "Home", ocid: "nav.home.link" },
  {
    to: "/competitors/add",
    icon: PlusCircle,
    label: "Add Competitor",
    ocid: "nav.add_competitor.link",
  },
  {
    to: "/scraped-data",
    icon: Table2,
    label: "Scraped Data",
    ocid: "nav.scraped_data.link",
  },
  {
    to: "/dashboard",
    icon: BarChart3,
    label: "Dashboard",
    ocid: "nav.dashboard.link",
  },
  { to: "/alerts", icon: Bell, label: "Alerts", ocid: "nav.alerts.link" },
];

export function Layout({ children }: { children: ReactNode }) {
  useSeedData();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 bg-sidebar sidebar-glow flex flex-col">
        {/* Logo */}
        <div className="px-5 py-6 border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center animate-pulse-glow">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-display font-bold text-sm text-sidebar-foreground leading-tight">
                PriceSpy
              </p>
              <p className="text-[10px] text-muted-foreground">
                Competitor Intel
              </p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => {
            const isActive =
              item.to === "/"
                ? currentPath === "/"
                : currentPath.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                data-ocid={item.ocid}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150
                  ${
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent"
                  }
                `}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-sidebar-border">
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            © {new Date().getFullYear()}.{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary/70 hover:text-primary transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto scrollbar-thin bg-background">
        {children}
      </main>

      <Toaster position="top-right" theme="dark" />
    </div>
  );
}

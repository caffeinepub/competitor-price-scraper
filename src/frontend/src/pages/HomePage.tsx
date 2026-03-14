import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Package,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  useGetAllCompetitors,
  useGetAllRecentPrices,
  useGetDashboardStats,
} from "../hooks/useQueries";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  loading?: boolean;
}) {
  return (
    <div className="stat-card rounded-xl p-5 flex items-start justify-between">
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
          {label}
        </p>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <p className="text-3xl font-display font-bold text-foreground animate-count">
            {value}
          </p>
        )}
      </div>
      <div
        className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}
      >
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  if (ms === 0) return "Never";
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function HomePage() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: competitors, isLoading: competitorsLoading } =
    useGetAllCompetitors();
  const { data: prices, isLoading: pricesLoading } = useGetAllRecentPrices();

  const recentPrices = (prices ?? []).slice(0, 8);

  return (
    <div className="min-h-full">
      {/* Hero */}
      <div className="relative overflow-hidden gradient-mesh border-b border-border px-8 py-12">
        <div className="relative z-10 max-w-3xl">
          <Badge className="mb-4 bg-primary/15 text-primary border-primary/30 font-medium text-xs px-3 py-1">
            <Activity className="w-3 h-3 mr-1.5" /> Live Monitoring
          </Badge>
          <h1 className="font-display text-4xl font-bold text-foreground mb-3 leading-tight">
            Competitor Price <span className="text-gradient">Intelligence</span>
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed max-w-xl">
            Track competitor pricing in real time. Automate scraping, set
            threshold alerts, and gain data-driven insights to stay ahead of the
            market.
          </p>
          <div className="flex gap-3 mt-6">
            <Link to="/competitors/add">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold">
                <TrendingUp className="w-4 h-4 mr-2" />
                Add Competitor
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button
                variant="outline"
                className="border-border hover:bg-secondary"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="px-8 py-8 space-y-8">
        {/* Stats */}
        <section>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
            Overview
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Total Competitors"
              value={stats ? String(stats.totalCompetitors) : "0"}
              icon={Users}
              color="bg-chart-2/15 text-chart-2"
              loading={statsLoading}
            />
            <StatCard
              label="Price Records"
              value={stats ? String(stats.totalPriceRecords) : "0"}
              icon={Package}
              color="bg-primary/15 text-primary"
              loading={statsLoading}
            />
            <StatCard
              label="Alerts Triggered"
              value={stats ? String(stats.alertsTriggeredCount) : "0"}
              icon={AlertTriangle}
              color="bg-chart-5/15 text-chart-5"
              loading={statsLoading}
            />
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Competitors */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                Active Competitors
              </h2>
              <Link to="/competitors/add">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary hover:text-primary h-7 px-2 text-xs"
                >
                  Manage →
                </Button>
              </Link>
            </div>
            <div className="space-y-2">
              {competitorsLoading &&
                ["s1", "s2", "s3", "s4"].map((k) => (
                  <Skeleton key={k} className="h-14 rounded-xl" />
                ))}
              {!competitorsLoading && (competitors ?? []).length === 0 && (
                <div
                  data-ocid="home.empty_state"
                  className="text-center py-8 text-muted-foreground text-sm"
                >
                  No competitors added yet.
                </div>
              )}
              {(competitors ?? []).slice(0, 5).map((c) => (
                <div
                  key={String(c.id)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-card border border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-foreground font-display">
                      {c.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {c.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {c.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={c.isActive ? "default" : "secondary"}
                      className={`text-[10px] px-2 py-0.5 ${
                        c.isActive
                          ? "bg-success/15 text-success border-success/30"
                          : ""
                      }`}
                    >
                      {c.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTimestamp(c.lastScraped)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Prices */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                Recent Price Data
              </h2>
              <Link to="/scraped-data">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary hover:text-primary h-7 px-2 text-xs"
                >
                  View All →
                </Button>
              </Link>
            </div>
            <div className="space-y-2">
              {pricesLoading &&
                ["s1", "s2", "s3", "s4", "s5"].map((k) => (
                  <Skeleton key={k} className="h-12 rounded-xl" />
                ))}
              {!pricesLoading && recentPrices.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No price data yet. Add competitors and trigger a scrape.
                </div>
              )}
              {recentPrices.map((p) => {
                const comp = (competitors ?? []).find(
                  (c) => c.id === p.competitorId,
                );
                return (
                  <div
                    key={`${String(p.competitorId)}-${p.productName}`}
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-card border border-border"
                  >
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        {p.productName}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {comp?.name ?? `ID ${String(p.competitorId)}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-primary font-mono">
                        $
                        {p.price.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                      <TrendingDown className="w-3 h-3 text-success" />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, RefreshCw, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGetAllCompetitors,
  useGetAllRecentPrices,
  useTriggerScrape,
} from "../hooks/useQueries";

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  if (ms === 0) return "—";
  return new Date(ms).toLocaleString();
}

export function ScrapedDataPage() {
  const { data: competitors, isLoading: compLoading } = useGetAllCompetitors();
  const {
    data: prices,
    isLoading: priceLoading,
    refetch,
  } = useGetAllRecentPrices();
  const scrapeMutation = useTriggerScrape();
  const [scrapingId, setScrapingId] = useState<bigint | null>(null);

  const handleScrape = async (competitorId: bigint, name: string) => {
    setScrapingId(competitorId);
    try {
      const results = await scrapeMutation.mutateAsync(competitorId);
      toast.success(`Scraped ${results.length} price records for ${name}.`);
      await refetch();
    } catch {
      toast.error(`Failed to scrape ${name}.`);
    } finally {
      setScrapingId(null);
    }
  };

  const isLoading = compLoading || priceLoading;

  return (
    <div className="px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Scraped Data
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Live price records from all monitored competitors.
        </p>
      </div>

      {/* Competitor Agent Status */}
      <div className="bg-card border border-border rounded-xl p-5 mb-6">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">
          Agent Status
        </h2>
        {compLoading && (
          <div className="flex gap-3">
            {["s1", "s2", "s3", "s4"].map((k) => (
              <Skeleton key={k} className="h-12 w-40 rounded-lg" />
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          {(competitors ?? []).map((c, idx) => (
            <div
              key={String(c.id)}
              className="flex items-center gap-3 px-4 py-2.5 bg-secondary/50 border border-border rounded-lg"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  scrapingId === c.id
                    ? "bg-warning animate-pulse"
                    : c.isActive
                      ? "bg-success animate-pulse-glow"
                      : "bg-muted-foreground"
                }`}
              />
              <span className="text-sm font-medium text-foreground">
                {c.name}
              </span>
              <Button
                size="sm"
                variant="ghost"
                data-ocid={`scraped_data.scrape.button.${idx + 1}`}
                onClick={() => handleScrape(c.id, c.name)}
                disabled={scrapingId !== null}
                className="h-6 px-2 text-[10px] text-primary hover:bg-primary/10 font-semibold"
              >
                {scrapingId === c.id ? (
                  <>
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />{" "}
                    Scraping...
                  </>
                ) : (
                  <>
                    <Zap className="w-3 h-3 mr-1" /> Scrape Now
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-display font-semibold text-sm text-foreground">
            Recent Price Records
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => refetch()}
            className="text-muted-foreground hover:text-foreground h-7 gap-1.5 text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </Button>
        </div>

        {isLoading ? (
          <div data-ocid="scraped_data.loading_state" className="p-5 space-y-2">
            {["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"].map((k) => (
              <Skeleton key={k} className="h-10 rounded" />
            ))}
          </div>
        ) : (prices ?? []).length === 0 ? (
          <div
            data-ocid="scraped_data.empty_state"
            className="text-center py-16 text-muted-foreground"
          >
            <p className="text-sm">No price data yet.</p>
            <p className="text-xs mt-1">
              Trigger a scrape above to populate data.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Competitor
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Product
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Price
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Currency
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Scraped At
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(prices ?? []).slice(0, 50).map((p, idx) => {
                const comp = (competitors ?? []).find(
                  (c) => c.id === p.competitorId,
                );
                return (
                  <TableRow
                    key={`${String(p.competitorId)}-${p.productName}-${idx}`}
                    data-ocid={`scraped_data.row.${idx + 1 > 10 ? 10 : idx + 1}`}
                    className="border-border"
                  >
                    <TableCell className="font-medium text-sm text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-secondary text-xs font-bold flex items-center justify-center font-display">
                          {comp?.name[0] ?? "?"}
                        </div>
                        {comp?.name ?? `ID ${String(p.competitorId)}`}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-foreground">
                      {p.productName}
                    </TableCell>
                    <TableCell className="font-mono font-semibold text-primary text-sm">
                      $
                      {p.price.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {p.currency}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {formatTimestamp(p.scrapedTimestamp)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`text-[10px] ${
                          comp?.isActive
                            ? "bg-success/15 text-success border-success/30"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {comp?.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Award, TrendingDown } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useGetAllCompetitors,
  useGetAllRecentPrices,
} from "../hooks/useQueries";

const DEMO_PRICES: Array<{
  competitorName: string;
  product: string;
  price: number;
}> = [
  { competitorName: "Amazon", product: "iPhone 15 Pro", price: 999 },
  { competitorName: "Best Buy", product: "iPhone 15 Pro", price: 1009 },
  { competitorName: "Walmart", product: "iPhone 15 Pro", price: 979 },
  { competitorName: "Target", product: "iPhone 15 Pro", price: 989 },
  { competitorName: "Amazon", product: "Samsung Galaxy S24", price: 799 },
  { competitorName: "Best Buy", product: "Samsung Galaxy S24", price: 789 },
  { competitorName: "Walmart", product: "Samsung Galaxy S24", price: 749 },
  { competitorName: "Target", product: "Samsung Galaxy S24", price: 759 },
  { competitorName: "Amazon", product: "Sony WH-1000XM5", price: 279 },
  { competitorName: "Best Buy", product: "Sony WH-1000XM5", price: 299 },
  { competitorName: "Walmart", product: "Sony WH-1000XM5", price: 259 },
  { competitorName: "Target", product: "Sony WH-1000XM5", price: 269 },
  { competitorName: "Amazon", product: "MacBook Air M3", price: 1099 },
  { competitorName: "Best Buy", product: "MacBook Air M3", price: 1149 },
  { competitorName: "Walmart", product: "MacBook Air M3", price: 1079 },
  { competitorName: "Target", product: "MacBook Air M3", price: 1089 },
  { competitorName: "Amazon", product: "Dell XPS 15", price: 1549 },
  { competitorName: "Best Buy", product: "Dell XPS 15", price: 1499 },
  { competitorName: "Walmart", product: "Dell XPS 15", price: 1479 },
  { competitorName: "Target", product: "Dell XPS 15", price: 1519 },
];

const LOWEST_COLOR = "oklch(0.74 0.18 140)";
const DEFAULT_COLOR = "oklch(0.72 0.19 180)";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-xl">
        <p className="text-xs font-semibold text-foreground mb-1">{label}</p>
        <p className="text-sm font-bold text-primary font-mono">
          $
          {payload[0].value.toLocaleString("en-US", {
            minimumFractionDigits: 2,
          })}
        </p>
      </div>
    );
  }
  return null;
}

export function DashboardPage() {
  const { data: competitors } = useGetAllCompetitors();
  const { data: prices, isLoading } = useGetAllRecentPrices();

  const allProducts = useMemo(() => {
    const from_live = [...new Set((prices ?? []).map((p) => p.productName))];
    const demo_prods = [...new Set(DEMO_PRICES.map((p) => p.product))];
    const combined = [...new Set([...from_live, ...demo_prods])];
    return combined.sort();
  }, [prices]);

  const [selectedProduct, setSelectedProduct] = useState("iPhone 15 Pro");

  const chartData = useMemo(() => {
    // Build from live prices first, fall back to demo
    const livePrices = (prices ?? []).filter(
      (p) => p.productName === selectedProduct,
    );

    if (livePrices.length > 0) {
      return livePrices.map((p) => {
        const comp = (competitors ?? []).find((c) => c.id === p.competitorId);
        return {
          name: comp?.name ?? `C${String(p.competitorId)}`,
          price: p.price,
        };
      });
    }

    // Use demo data
    return DEMO_PRICES.filter((p) => p.product === selectedProduct).map(
      (p) => ({ name: p.competitorName, price: p.price }),
    );
  }, [prices, competitors, selectedProduct]);

  const minPrice = Math.min(...chartData.map((d) => d.price));

  return (
    <div className="px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Price Dashboard
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Compare competitor pricing side by side. Green bar = lowest price.
        </p>
      </div>

      {/* Chart Card */}
      <div className="bg-card border border-border rounded-xl p-6 mb-6 card-glow">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-semibold text-base text-foreground">
              Price Comparison
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select a product to compare across competitors
            </p>
          </div>
          <Select value={selectedProduct} onValueChange={setSelectedProduct}>
            <SelectTrigger className="w-52 bg-input border-border text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {allProducts.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div
            data-ocid="dashboard.loading_state"
            className="h-64 flex items-center justify-center"
          >
            <Skeleton className="w-full h-64" />
          </div>
        ) : (
          <div data-ocid="dashboard.chart_point">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={chartData}
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.24 0.02 265)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{
                    fill: "oklch(0.58 0.025 265)",
                    fontSize: 12,
                    fontFamily: "'Plus Jakarta Sans'",
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{
                    fill: "oklch(0.58 0.025 265)",
                    fontSize: 11,
                    fontFamily: "'JetBrains Mono'",
                  }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v.toLocaleString()}`}
                  width={70}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "oklch(0.72 0.19 180 / 0.05)" }}
                />
                <Bar dataKey="price" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={
                        entry.price === minPrice ? LOWEST_COLOR : DEFAULT_COLOR
                      }
                      opacity={entry.price === minPrice ? 1 : 0.65}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-sm"
                  style={{ background: LOWEST_COLOR }}
                />
                Lowest price
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-sm"
                  style={{ background: DEFAULT_COLOR, opacity: 0.65 }}
                />
                Other prices
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Summary Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="font-display font-semibold text-sm text-foreground">
            Price Summary — {selectedProduct}
          </h2>
        </div>
        {chartData.length === 0 ? (
          <div
            data-ocid="dashboard.empty_state"
            className="text-center py-10 text-muted-foreground text-sm"
          >
            No data for this product.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Competitor
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Price
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  vs Lowest
                </TableHead>
                <TableHead className="text-xs text-muted-foreground font-semibold uppercase tracking-wide">
                  Rank
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...chartData]
                .sort((a, b) => a.price - b.price)
                .map((row, idx) => {
                  const diff = row.price - minPrice;
                  const isLowest = row.price === minPrice;
                  return (
                    <TableRow key={row.name} className="border-border">
                      <TableCell className="font-medium text-sm text-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-secondary text-xs font-bold flex items-center justify-center font-display">
                            {row.name[0]}
                          </div>
                          {row.name}
                        </div>
                      </TableCell>
                      <TableCell
                        className="font-mono font-semibold text-sm"
                        style={{ color: isLowest ? LOWEST_COLOR : undefined }}
                      >
                        $
                        {row.price.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-sm">
                        {isLowest ? (
                          <span className="text-success text-xs font-semibold flex items-center gap-1">
                            <TrendingDown className="w-3 h-3" /> Best price
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs font-mono">
                            +${diff.toFixed(2)}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {isLowest ? (
                          <Badge className="bg-success/15 text-success border-success/30 text-[10px]">
                            <Award className="w-3 h-3 mr-1" /> #1
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            #{idx + 1}
                          </span>
                        )}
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

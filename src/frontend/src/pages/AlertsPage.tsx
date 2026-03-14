import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  Bell,
  BellRing,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddPriceAlert,
  useCheckAlerts,
  useDeleteAlert,
  useGetAllAlerts,
  useGetAllCompetitors,
} from "../hooks/useQueries";

export function AlertsPage() {
  const { data: competitors } = useGetAllCompetitors();
  const { data: alerts, isLoading } = useGetAllAlerts();
  const addAlertMutation = useAddPriceAlert();
  const deleteAlertMutation = useDeleteAlert();
  const checkAlertsMutation = useCheckAlerts();

  const [competitorId, setCompetitorId] = useState("");
  const [product, setProduct] = useState("");
  const [threshold, setThreshold] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitorId || !product.trim() || !threshold) return;
    try {
      await addAlertMutation.mutateAsync({
        competitorId: BigInt(competitorId),
        product: product.trim(),
        threshold: Number.parseFloat(threshold),
      });
      toast.success("Alert created successfully!");
      setCompetitorId("");
      setProduct("");
      setThreshold("");
    } catch {
      toast.error("Failed to create alert.");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteAlertMutation.mutateAsync(id);
      toast.success("Alert deleted.");
    } catch {
      toast.error("Failed to delete alert.");
    }
  };

  const handleCheckAlerts = async () => {
    try {
      const triggered = await checkAlertsMutation.mutateAsync();
      const count = triggered.filter((a) => a.alertTriggered).length;
      toast.success(`Checked all alerts. ${count} triggered.`);
    } catch {
      toast.error("Failed to check alerts.");
    }
  };

  return (
    <div className="px-8 py-8 max-w-4xl">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Price Alerts
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Get notified when competitor prices cross your thresholds.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleCheckAlerts}
          disabled={checkAlertsMutation.isPending}
          className="border-border hover:bg-secondary"
        >
          {checkAlertsMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Checking...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" /> Check Alerts
            </>
          )}
        </Button>
      </div>

      {/* Add Alert Form */}
      <div className="bg-card border border-border rounded-xl p-6 mb-8 card-glow">
        <h2 className="font-display font-semibold text-base text-foreground mb-5 flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" /> New Alert
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Competitor
              </Label>
              <Select
                value={competitorId}
                onValueChange={setCompetitorId}
                required
              >
                <SelectTrigger
                  data-ocid="alerts.competitor.select"
                  className="bg-input border-border"
                >
                  <SelectValue placeholder="Select competitor" />
                </SelectTrigger>
                <SelectContent>
                  {(competitors ?? []).map((c) => (
                    <SelectItem key={String(c.id)} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="alert-product"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
              >
                Product Name
              </Label>
              <Input
                id="alert-product"
                data-ocid="alerts.product.input"
                placeholder="e.g. iPhone 15 Pro"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                className="bg-input border-border"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="alert-threshold"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
              >
                Threshold Price ($)
              </Label>
              <Input
                id="alert-threshold"
                data-ocid="alerts.threshold.input"
                placeholder="e.g. 950"
                type="number"
                step="0.01"
                min="0"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="bg-input border-border font-mono"
                required
              />
            </div>
          </div>
          <Button
            type="submit"
            data-ocid="alerts.add.submit_button"
            disabled={
              addAlertMutation.isPending ||
              !competitorId ||
              !product ||
              !threshold
            }
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
          >
            {addAlertMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating...
              </>
            ) : (
              "Create Alert"
            )}
          </Button>
        </form>
      </div>

      {/* Alerts List */}
      <div>
        <h2 className="font-display font-semibold text-base text-foreground mb-4">
          Active Alerts
        </h2>
        {isLoading && (
          <div data-ocid="alerts.loading_state" className="space-y-3">
            {["s1", "s2", "s3"].map((k) => (
              <Skeleton key={k} className="h-16 rounded-xl" />
            ))}
          </div>
        )}
        {!isLoading && (alerts ?? []).length === 0 && (
          <div
            data-ocid="alerts.empty_state"
            className="text-center py-12 text-muted-foreground"
          >
            <Bell className="w-8 h-8 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No alerts configured yet.</p>
            <p className="text-xs mt-1">Create your first alert above.</p>
          </div>
        )}
        <div className="space-y-2">
          {(alerts ?? []).map((alert, idx) => {
            const comp = (competitors ?? []).find(
              (c) => c.id === alert.competitorId,
            );
            return (
              <div
                key={String(alert.id)}
                data-ocid={`alerts.item.${idx + 1}`}
                className={`flex items-center justify-between px-5 py-4 bg-card border rounded-xl ${
                  alert.alertTriggered
                    ? "border-chart-5/40 bg-chart-5/5"
                    : "border-border"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                      alert.alertTriggered ? "bg-chart-5/20" : "bg-secondary"
                    }`}
                  >
                    {alert.alertTriggered ? (
                      <BellRing className="w-4 h-4 text-chart-5" />
                    ) : (
                      <Bell className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {alert.product}
                      </span>
                      <Badge
                        className={`text-[10px] ${
                          alert.alertTriggered
                            ? "bg-chart-5/15 text-chart-5 border-chart-5/30"
                            : "bg-success/15 text-success border-success/30"
                        }`}
                      >
                        {alert.alertTriggered ? (
                          <>
                            <AlertTriangle className="w-2.5 h-2.5 mr-1" />{" "}
                            Triggered
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-2.5 h-2.5 mr-1" />{" "}
                            Watching
                          </>
                        )}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {comp?.name ?? `Competitor ${String(alert.competitorId)}`}{" "}
                      · Threshold:{" "}
                      <span className="font-mono font-semibold">
                        $
                        {alert.thresholdPrice.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </span>
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  data-ocid={`alerts.delete_button.${idx + 1}`}
                  onClick={() => handleDelete(alert.id)}
                  disabled={deleteAlertMutation.isPending}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                >
                  {deleteAlertMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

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
import { CheckCircle2, Globe, Loader2, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddCompetitor,
  useDeleteCompetitor,
  useGetAllCompetitors,
} from "../hooks/useQueries";

const CATEGORIES = ["Electronics", "Clothing", "Food", "Software", "Other"];

export function AddCompetitorPage() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("");
  const [success, setSuccess] = useState(false);

  const { data: competitors, isLoading } = useGetAllCompetitors();
  const addMutation = useAddCompetitor();
  const deleteMutation = useDeleteCompetitor();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim() || !category) return;
    try {
      await addMutation.mutateAsync({
        name: name.trim(),
        url: url.trim(),
        category,
      });
      toast.success(`${name} added successfully!`);
      setName("");
      setUrl("");
      setCategory("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      toast.error("Failed to add competitor. Please try again.");
    }
  };

  const handleDelete = async (id: bigint, compName: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(`${compName} removed.`);
    } catch {
      toast.error("Failed to delete competitor.");
    }
  };

  return (
    <div className="px-8 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Add Competitor
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track a new competitor's pricing across their product catalog.
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-card border border-border rounded-xl p-6 mb-8 card-glow">
        <h2 className="font-display font-semibold text-base text-foreground mb-5">
          Competitor Details
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="comp-name"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
              >
                Company Name
              </Label>
              <Input
                id="comp-name"
                data-ocid="add_competitor.name.input"
                placeholder="e.g. Amazon, Best Buy"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-input border-border"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="comp-url"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
              >
                Website URL
              </Label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  id="comp-url"
                  data-ocid="add_competitor.url.input"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="bg-input border-border pl-9"
                  type="url"
                  required
                />
              </div>
            </div>
          </div>
          <div className="space-y-1.5 max-w-xs">
            <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Category
            </Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger
                data-ocid="add_competitor.category.select"
                className="bg-input border-border"
              >
                <Tag className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              data-ocid="add_competitor.submit_button"
              disabled={addMutation.isPending || !name || !url || !category}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            >
              {addMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Adding...
                </>
              ) : (
                "Add Competitor"
              )}
            </Button>
            {success && (
              <span
                data-ocid="add_competitor.success_state"
                className="flex items-center gap-1.5 text-success text-sm font-medium"
              >
                <CheckCircle2 className="w-4 h-4" /> Added successfully!
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Competitors List */}
      <div>
        <h2 className="font-display font-semibold text-base text-foreground mb-4">
          All Competitors
        </h2>
        {isLoading && (
          <div data-ocid="add_competitor.loading_state" className="space-y-3">
            {["s1", "s2", "s3", "s4"].map((k) => (
              <Skeleton key={k} className="h-16 rounded-xl" />
            ))}
          </div>
        )}
        {!isLoading && (competitors ?? []).length === 0 && (
          <div
            data-ocid="add_competitor.empty_state"
            className="text-center py-12 text-muted-foreground"
          >
            No competitors yet. Add your first one above.
          </div>
        )}
        <div className="space-y-2">
          {(competitors ?? []).map((c, idx) => (
            <div
              key={String(c.id)}
              data-ocid={`competitor.item.${idx + 1}`}
              className="flex items-center justify-between px-5 py-3.5 bg-card border border-border rounded-xl"
            >
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-sm font-bold font-display text-foreground">
                  {c.name[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {c.name}
                    </span>
                    <Badge
                      variant={c.isActive ? "default" : "secondary"}
                      className={`text-[10px] ${
                        c.isActive
                          ? "bg-success/15 text-success border-success/30"
                          : ""
                      }`}
                    >
                      {c.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {c.websiteUrl} · {c.category}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                data-ocid={`competitor.delete_button.${idx + 1}`}
                onClick={() => handleDelete(c.id, c.name)}
                disabled={deleteMutation.isPending}
                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Alert,
  Competitor,
  DashboardStats,
  PriceRecord,
} from "../backend.d";
import { useActor } from "./useActor";

export function useGetAllCompetitors() {
  const { actor, isFetching } = useActor();
  return useQuery<Competitor[]>({
    queryKey: ["competitors"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCompetitors();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllRecentPrices() {
  const { actor, isFetching } = useActor();
  return useQuery<PriceRecord[]>({
    queryKey: ["prices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRecentPrices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetDashboardStats() {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats>({
    queryKey: ["dashboardStats"],
    queryFn: async () => {
      if (!actor)
        return {
          totalPriceRecords: 0n,
          totalCompetitors: 0n,
          alertsTriggeredCount: 0n,
        };
      return actor.getDashboardStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllAlerts() {
  const { actor, isFetching } = useActor();
  return useQuery<Alert[]>({
    queryKey: ["alerts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAlerts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCompetitor() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      url,
      category,
    }: { name: string; url: string; category: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.addCompetitor(name, url, category);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["competitors"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useDeleteCompetitor() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteCompetitor(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["competitors"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useTriggerScrape() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (competitorId: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.triggerScrape(competitorId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["prices"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useAddPriceAlert() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      competitorId,
      product,
      threshold,
    }: { competitorId: bigint; product: string; threshold: number }) => {
      if (!actor) throw new Error("No actor");
      return actor.addPriceAlert(competitorId, product, threshold);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useDeleteAlert() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteAlert(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
    },
  });
}

export function useCheckAlerts() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.checkAlerts();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
    },
  });
}

export function useSeedData() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();
  return useQuery({
    queryKey: ["seed"],
    queryFn: async () => {
      if (!actor) return null;
      const seeded = localStorage.getItem("cps_seeded_v2");
      if (seeded) return null;
      // Check if already has data
      const existing = await actor.getAllCompetitors();
      if (existing.length > 0) {
        localStorage.setItem("cps_seeded_v2", "1");
        return null;
      }
      const competitors = [
        { name: "Amazon", url: "https://amazon.com", category: "Electronics" },
        {
          name: "Best Buy",
          url: "https://bestbuy.com",
          category: "Electronics",
        },
        {
          name: "Walmart",
          url: "https://walmart.com",
          category: "Electronics",
        },
        { name: "Target", url: "https://target.com", category: "Electronics" },
      ];
      const added = await Promise.all(
        competitors.map((c) => actor.addCompetitor(c.name, c.url, c.category)),
      );
      // Trigger scrape for all
      await Promise.all(added.map((c) => actor.triggerScrape(c.id)));
      // Add alerts
      if (added.length >= 2) {
        await Promise.all([
          actor.addPriceAlert(added[0].id, "iPhone 15 Pro", 950),
          actor.addPriceAlert(added[1].id, "Samsung Galaxy S24", 770),
        ]);
      }
      localStorage.setItem("cps_seeded_v2", "1");
      qc.invalidateQueries({ queryKey: ["competitors"] });
      qc.invalidateQueries({ queryKey: ["prices"] });
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["dashboardStats"] });
      return null;
    },
    enabled: !!actor && !isFetching,
    staleTime: Number.POSITIVE_INFINITY,
  });
}

import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useDashboardStats() {
  return useQuery({
    queryKey: [api.analytics.dashboard.path],
    queryFn: async () => {
      const res = await fetch(api.analytics.dashboard.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return api.analytics.dashboard.responses[200].parse(await res.json());
    },
    refetchInterval: 30000, // Poll every 30s
  });
}

export function useViolationTrends() {
  return useQuery({
    queryKey: [api.analytics.trends.path],
    queryFn: async () => {
      const res = await fetch(api.analytics.trends.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch trends");
      return api.analytics.trends.responses[200].parse(await res.json());
    },
  });
}

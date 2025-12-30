import { useQuery } from "@tanstack/react-query";
import type { DashboardStats, ViolationTrend } from "@shared/schema";

export function useDashboardStats(projectId: number) {
  return useQuery<DashboardStats>({
    queryKey: ["/api/projects", projectId, "analytics", "dashboard"],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/analytics/dashboard`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return res.json();
    },
    enabled: !!projectId,
    refetchInterval: 30000,
  });
}

export function useViolationTrends(projectId: number) {
  return useQuery<ViolationTrend[]>({
    queryKey: ["/api/projects", projectId, "analytics", "trends"],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/analytics/trends`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch trends");
      return res.json();
    },
    enabled: !!projectId,
  });
}

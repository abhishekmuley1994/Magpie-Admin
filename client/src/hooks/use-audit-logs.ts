import { useQuery } from "@tanstack/react-query";
import type { AuditLog } from "@shared/schema";

export function useAuditLogs(projectId: number) {
  return useQuery<AuditLog[]>({
    queryKey: ["/api/projects", projectId, "audit-logs"],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/audit-logs`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch audit logs");
      return res.json();
    },
    enabled: !!projectId,
    staleTime: 30000,
  });
}

import { useQuery } from "@tanstack/react-query";

export function useAuditLogs() {
  return useQuery({
    queryKey: ["/api/audit-logs"],
    staleTime: 30000, // 30 seconds
  });
}

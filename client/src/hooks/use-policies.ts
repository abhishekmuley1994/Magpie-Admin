import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { buildUrl } from "@shared/routes";
import type { InsertPolicy, UpdatePolicy, Policy } from "@shared/schema";

export function usePolicies(projectId: number) {
  return useQuery<Policy[]>({
    queryKey: ["/api/projects", projectId, "policies"],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/policies`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch policies");
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function usePolicy(id: number) {
  return useQuery<Policy | null>({
    queryKey: ["/api/policies", id],
    queryFn: async () => {
      const res = await fetch(`/api/policies/${id}`, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch policy");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useCreatePolicy(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertPolicy) => {
      const res = await fetch(`/api/projects/${projectId}/policies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) throw new Error("Validation failed");
        throw new Error("Failed to create policy");
      }
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "policies"] }),
  });
}

export function useUpdatePolicy(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdatePolicy) => {
      const res = await fetch(`/api/policies/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update policy");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "policies"] }),
  });
}

export function useDeletePolicy(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/policies/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok && res.status !== 404) throw new Error("Failed to delete policy");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "policies"] }),
  });
}

export function useGenerateSdk(id: number) {
  return useQuery({
    queryKey: ["/api/policies", id, "sdk"],
    queryFn: async () => {
      const res = await fetch(`/api/policies/${id}/sdk`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to generate SDK");
      return res.json();
    },
    enabled: id > 0,
  });
}

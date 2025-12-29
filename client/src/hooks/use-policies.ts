import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertPolicy, type UpdatePolicy } from "@shared/routes";

export function usePolicies() {
  return useQuery({
    queryKey: [api.policies.list.path],
    queryFn: async () => {
      const res = await fetch(api.policies.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch policies");
      return api.policies.list.responses[200].parse(await res.json());
    },
  });
}

export function usePolicy(id: number) {
  return useQuery({
    queryKey: [api.policies.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.policies.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch policy");
      return api.policies.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreatePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertPolicy) => {
      const res = await fetch(api.policies.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
           // Parse error if needed, or throw generic
           throw new Error("Validation failed");
        }
        throw new Error("Failed to create policy");
      }
      return api.policies.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.policies.list.path] }),
  });
}

export function useUpdatePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdatePolicy) => {
      const url = buildUrl(api.policies.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update policy");
      return api.policies.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.policies.list.path] }),
  });
}

export function useDeletePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.policies.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok && res.status !== 404) throw new Error("Failed to delete policy");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.policies.list.path] }),
  });
}

export function useGenerateSdk(id: number) {
  return useQuery({
    queryKey: [api.policies.generateSdk.path, id],
    queryFn: async () => {
      const url = buildUrl(api.policies.generateSdk.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to generate SDK");
      return api.policies.generateSdk.responses[200].parse(await res.json());
    },
    enabled: id > 0,
  });
}

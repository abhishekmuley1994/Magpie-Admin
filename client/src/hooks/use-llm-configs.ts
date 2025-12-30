import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { LlmConfig, InsertLlmConfig } from "@shared/schema";

export function useLlmConfigs(projectId: number) {
  return useQuery<LlmConfig[]>({
    queryKey: ["/api/projects", projectId, "llm-configs"],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/llm-configs`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch LLM configs");
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useCreateLlmConfig(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertLlmConfig) => {
      const res = await fetch(`/api/projects/${projectId}/llm-configs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to create LLM config");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "llm-configs"] }),
  });
}

export function useDeleteLlmConfig(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/llm-configs/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete LLM config");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "llm-configs"] }),
  });
}

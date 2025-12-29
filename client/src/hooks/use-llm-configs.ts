import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertLlmConfig } from "@shared/routes";

export function useLlmConfigs() {
  return useQuery({
    queryKey: [api.llmConfigs.list.path],
    queryFn: async () => {
      const res = await fetch(api.llmConfigs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch LLM configs");
      return api.llmConfigs.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateLlmConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertLlmConfig) => {
      const res = await fetch(api.llmConfigs.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to create LLM config");
      return api.llmConfigs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.llmConfigs.list.path] }),
  });
}

export function useDeleteLlmConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.llmConfigs.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete LLM config");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.llmConfigs.list.path] }),
  });
}

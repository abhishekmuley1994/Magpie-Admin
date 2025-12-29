import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type ReviewDecision } from "@shared/routes";

export function useReviews(status?: 'pending' | 'reviewed' | 'escalated' | 'resolved') {
  return useQuery({
    queryKey: [api.reviews.list.path, status],
    queryFn: async () => {
      // Build query string manually or via URLSearchParams since helper doesn't do query params yet
      const url = new URL(api.reviews.list.path, window.location.origin);
      if (status) url.searchParams.append("status", status);
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return api.reviews.list.responses[200].parse(await res.json());
    },
  });
}

export function useReview(id: number) {
  return useQuery({
    queryKey: [api.reviews.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.reviews.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch review");
      return api.reviews.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useDecideReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ReviewDecision }) => {
      const url = buildUrl(api.reviews.decide.path, { id });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to submit decision");
      return api.reviews.decide.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.reviews.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.analytics.dashboard.path] });
    },
  });
}

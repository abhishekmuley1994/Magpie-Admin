import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Review, ReviewDecision } from "@shared/schema";

export function useReviews(projectId: number, status?: 'pending' | 'reviewed' | 'escalated' | 'resolved') {
  return useQuery<Review[]>({
    queryKey: ["/api/projects", projectId, "reviews", status],
    queryFn: async () => {
      const url = new URL(`/api/projects/${projectId}/reviews`, window.location.origin);
      if (status) url.searchParams.append("status", status);
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return res.json();
    },
    enabled: !!projectId,
  });
}

export function useReview(id: number) {
  return useQuery<Review | null>({
    queryKey: ["/api/reviews", id],
    queryFn: async () => {
      const res = await fetch(`/api/reviews/${id}`, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch review");
      return res.json();
    },
    enabled: !!id,
  });
}

export function useDecideReview(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: ReviewDecision }) => {
      const res = await fetch(`/api/reviews/${id}/decide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to submit decision");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "analytics"] });
    },
  });
}

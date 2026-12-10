import { useQuery } from "@tanstack/react-query";
import { getAdminFeedback } from "@/features/admin/api/admin.api";

export function useAdminFeedback(page: number) {
  return useQuery({
    queryKey: ["admin", "feedback", page],
    queryFn: () => getAdminFeedback(page)
  });
}

import { useQuery } from "@tanstack/react-query";
import { getAdminDashboard } from "@/features/admin/api/admin.api";

export function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: getAdminDashboard
  });
}

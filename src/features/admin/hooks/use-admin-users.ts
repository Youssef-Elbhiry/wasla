import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  blockAdminUser,
  deleteAdminUser,
  getAdminCustomers,
  getAdminDrivers,
  unblockAdminUser
} from "@/features/admin/api/admin.api";

export type AdminUserKind = "drivers" | "customers";

export function useAdminUsers(
  kind: AdminUserKind,
  page: number,
  search: string
) {
  return useQuery({
    queryKey: ["admin", kind, page, search],
    queryFn: () =>
      kind === "drivers"
        ? getAdminDrivers(page, search)
        : getAdminCustomers(page, search)
  });
}

export function useAdminUserActions() {
  const queryClient = useQueryClient();

  const refreshUsers = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "drivers"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "customers"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] })
    ]);
  };

  const block = useMutation({
    mutationFn: blockAdminUser,
    onSuccess: refreshUsers
  });
  const unblock = useMutation({
    mutationFn: unblockAdminUser,
    onSuccess: refreshUsers
  });
  const remove = useMutation({
    mutationFn: deleteAdminUser,
    onSuccess: refreshUsers
  });

  return { block, unblock, remove };
}

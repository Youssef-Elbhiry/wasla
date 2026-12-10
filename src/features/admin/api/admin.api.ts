import { apiClient } from "@/lib/api-client";
import type {
  AdminDashboard,
  AdminFeedback,
  AdminPage,
  AdminUser
} from "@/features/admin/api/admin.types";

export async function getAdminDashboard() {
  const response = await apiClient.get<AdminDashboard>("/admin/dashboard");
  return response.data;
}

export async function getAdminDrivers(page: number, search: string) {
  const response = await apiClient.get<AdminPage<AdminUser>>("/admin/drivers", {
    params: { page, search: search || undefined }
  });
  return response.data;
}

export async function getAdminCustomers(page: number, search: string) {
  const response = await apiClient.get<AdminPage<AdminUser>>(
    "/admin/customers",
    { params: { page, search: search || undefined } }
  );
  return response.data;
}

export async function blockAdminUser(id: string) {
  const response = await apiClient.post<{ message: string }>(
    `/admin/users/${encodeURIComponent(id)}/block`
  );
  return response.data;
}

export async function unblockAdminUser(id: string) {
  const response = await apiClient.post<{ message: string }>(
    `/admin/users/${encodeURIComponent(id)}/unblock`
  );
  return response.data;
}

export async function deleteAdminUser(id: string) {
  const response = await apiClient.delete<{ message: string }>(
    `/admin/users/${encodeURIComponent(id)}`
  );
  return response.data;
}

export async function getAdminFeedback(page: number) {
  const response = await apiClient.get<AdminPage<AdminFeedback>>("/feedback", {
    params: { page }
  });
  return response.data;
}

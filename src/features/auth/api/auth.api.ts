import type {
  AuthResponse,
  AdminRegisterRequest,
  LoginRequest,
  RegisterRequest
} from "@/features/auth/api/auth.types";
import { apiClient } from "@/lib/api-client";

export async function registerAccount(
  request: RegisterRequest | AdminRegisterRequest
) {
  const response = await apiClient.post<AuthResponse>(
    "/account/register",
    request,
    { skipAuthRefresh: true }
  );
  return response.data;
}

export async function loginAccount(request: LoginRequest) {
  const response = await apiClient.post<AuthResponse>(
    "/account/login",
    request,
    { skipAuthRefresh: true }
  );
  return response.data;
}

export async function refreshSession() {
  const response = await apiClient.get<AuthResponse>(
    "/account/refreshToken",
    { skipAuthRefresh: true }
  );
  return response.data;
}

export async function revokeSession() {
  const response = await apiClient.post<string>(
    "/account/revokeToken",
    undefined,
    { skipAuthRefresh: true }
  );
  return response.data;
}

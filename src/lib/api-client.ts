import axios, { type InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";
import {
  clearAuthSession,
  getAuthSession,
  setAuthSession
} from "@/lib/auth-storage";
import type { AuthResponse } from "@/features/auth/api/auth.types";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuthRefresh?: boolean;
  }
}

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipAuthRefresh?: boolean;
}

function getApiBaseUrl(): string {
  const configuredUrl = import.meta.env.VITE_API_URL?.trim();

  // In deployment, keep API traffic on the frontend origin. Vercel and Vite
  // proxy same-origin /api/v1 requests to the backend, avoiding browser CORS.
  if (configuredUrl?.startsWith("/")) {
    return configuredUrl.replace(/\/+$/, "");
  }

  return "/api/v1";
}

const baseURL = getApiBaseUrl();

export const apiClient = axios.create({
  baseURL,
  timeout: 15_000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" }
});

let refreshPromise: Promise<AuthResponse> | null = null;

function redactApiData(value: unknown, fieldName = ""): unknown {
  if (
    /authorization|cookie|email|name|password|phone|secret|token/i.test(
      fieldName
    )
  ) {
    return "[REDACTED]";
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactApiData(item));
  }

  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        redactApiData(item, key)
      ])
    );
  }

  return value;
}

function logApiResponse(
  level: "info" | "error",
  details: {
    method?: string;
    url?: string;
    status?: number;
    data: unknown;
  }
) {
  if (!import.meta.env.DEV) return;

  const safeUrl = details.url?.split("?")[0].replace(
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
    "[id]"
  );
  console[level]("[API response]", {
    method: details.method?.toUpperCase(),
    url: safeUrl,
    status: details.status,
    data: redactApiData(details.data)
  });
}

apiClient.interceptors.request.use((config) => {
  const session = getAuthSession();
  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    logApiResponse("info", {
      method: response.config.method,
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    return response;
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) {
      toast.error("حدث خطأ غير متوقع. حاول مرة أخرى.");
      return Promise.reject(error);
    }

    const request = error.config as RetryableRequest | undefined;
    const status = error.response?.status;
    const isRefreshRequest = request?.url?.includes("/account/refreshToken");

    logApiResponse("error", {
      method: request?.method,
      url: request?.url,
      status,
      data: error.response?.data ?? error.message
    });

    if (
      status === 401 &&
      request &&
      !request.skipAuthRefresh &&
      !request._retry &&
      !isRefreshRequest
    ) {
      request._retry = true;
      const currentSession = getAuthSession();
      if (!currentSession) {
        return Promise.reject(error);
      }

      if (request.headers.Authorization !== `Bearer ${currentSession.token}`) {
        request.headers.Authorization = `Bearer ${currentSession.token}`;
        return apiClient(request);
      }

      refreshPromise ??= import("@/features/auth/api/auth.api")
        .then(({ refreshSession }) => refreshSession())
        .catch((refreshError: unknown) => {
          clearAuthSession();
          toast.error("انتهت جلستك. سجّل الدخول مرة أخرى.");
          throw refreshError;
        });

      let refreshed: AuthResponse;
      try {
        refreshed = await refreshPromise;
      } catch {
        return Promise.reject(error);
      } finally {
        refreshPromise = null;
      }

      const session = setAuthSession(refreshed);
      request.headers.Authorization = `Bearer ${session.token}`;
      return apiClient(request);
    }

    if (status === 401 && request?._retry && !isRefreshRequest) {
      clearAuthSession();
      toast.error("انتهت جلستك. سجّل الدخول مرة أخرى.");
    }

    if (!error.response) {
      toast.error("تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.");
    } else if (status === 403) {
      toast.error("ليس لديك صلاحية لتنفيذ هذا الإجراء.");
    } else if (status !== undefined && status !== 401 && status >= 500) {
      toast.error("حدث خطأ في الخادم. حاول مرة أخرى لاحقًا.");
    }

    return Promise.reject(error);
  }
);


import type { AuthResponse, AuthSession, Role } from "@/features/auth/api/auth.types";

const AUTH_STORAGE_KEY = "wasla.auth";
export const SESSION_UPDATED_EVENT = "wasla:session-updated";
export const SESSION_EXPIRED_EVENT = "wasla:session-expired";

const roleHome: Record<Role, string> = {
  Customer: "/home",
  Driver: "/driver/available",
  Admin: "/admin/dashboard"
};

export function getRoleHome(role: Role) {
  return roleHome[role];
}

export function getAuthSession(): AuthSession | null {
  const value = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(value);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "token" in parsed &&
      "name" in parsed &&
      "role" in parsed &&
      "refreshTokenExpiration" in parsed &&
      "phoneNumber" in parsed &&
      typeof parsed.token === "string" &&
      typeof parsed.name === "string" &&
      typeof parsed.refreshTokenExpiration === "string" &&
      typeof parsed.phoneNumber === "string" &&
      (parsed.role === "Customer" ||
        parsed.role === "Driver" ||
        parsed.role === "Admin")
    ) {
      return parsed as AuthSession;
    }
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  localStorage.removeItem(AUTH_STORAGE_KEY);
  return null;
}

export function setAuthSession(response: AuthResponse) {
  const session: AuthSession = {
    token: response.token,
    name: response.name,
    role: response.role,
    refreshTokenExpiration: response.refreshTokenExpiration,
    phoneNumber: response.phoneNumber
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(SESSION_UPDATED_EVENT));
  return session;
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import type { PropsWithChildren } from "react";
import {
  loginAccount,
  registerAccount,
  revokeSession
} from "@/features/auth/api/auth.api";
import type {
  AuthResponse,
  AuthSession,
  LoginRequest,
  RegisterRequest
} from "@/features/auth/api/auth.types";
import {
  clearAuthSession,
  getAuthSession,
  SESSION_EXPIRED_EVENT,
  SESSION_UPDATED_EVENT,
  setAuthSession
} from "@/lib/auth-storage";

interface AuthContextValue {
  session: AuthSession | null;
  login: (request: LoginRequest) => Promise<AuthResponse>;
  register: (request: RegisterRequest) => Promise<AuthResponse>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(getAuthSession);

  useEffect(() => {
    const updateSession = () => setSession(getAuthSession());
    const expireSession = () => setSession(null);
    window.addEventListener(SESSION_UPDATED_EVENT, updateSession);
    window.addEventListener(SESSION_EXPIRED_EVENT, expireSession);

    return () => {
      window.removeEventListener(SESSION_UPDATED_EVENT, updateSession);
      window.removeEventListener(SESSION_EXPIRED_EVENT, expireSession);
    };
  }, []);

  const login = useCallback(async (request: LoginRequest) => {
    const response = await loginAccount(request);
    setSession(setAuthSession(response));
    return response;
  }, []);

  const register = useCallback(async (request: RegisterRequest) => {
    const response = await registerAccount(request);
    setSession(setAuthSession(response));
    return response;
  }, []);

  const logout = useCallback(async () => {
    try {
      await revokeSession();
    } catch {
      // The API interceptor reports the revoke failure; local logout still completes.
    } finally {
      clearAuthSession();
      setSession(null);
    }
  }, []);

  const value = useMemo(
    () => ({ session, login, register, logout }),
    [session, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

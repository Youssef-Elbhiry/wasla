import { Navigate } from "react-router-dom";
import type { PropsWithChildren } from "react";
import type { Role } from "@/features/auth/api/auth.types";
import { useAuth } from "@/features/auth/auth-context";
import { getRoleHome } from "@/lib/auth-storage";

interface ProtectedRouteProps extends PropsWithChildren {
  allowedRole: Role;
}

export function ProtectedRoute({
  allowedRole,
  children
}: ProtectedRouteProps) {
  const { session } = useAuth();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (session.role !== allowedRole) {
    return <Navigate to={getRoleHome(session.role)} replace />;
  }

  return children;
}

import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { AppRole } from "@/types/enums";
import { LoadingScreen } from "./LoadingScreen";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: AppRole[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { isAuthenticated, loading, hasAnyRole, roles } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requiredRoles && requiredRoles.length > 0) {
    // Si todavía no se han cargado roles, esperamos.
    if (roles.length === 0) return <LoadingScreen />;
    if (!hasAnyRole(requiredRoles)) {
      return <Navigate to="/app/dashboard" replace />;
    }
  }

  return <>{children}</>;
}

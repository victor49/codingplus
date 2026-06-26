import type { ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import type { AppRole } from "@/types/enums";

interface RoleGateProps {
  roles: AppRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

/** Muestra `children` sólo si el usuario tiene alguno de los roles. */
export function RoleGate({ roles, children, fallback = null }: RoleGateProps) {
  const { hasAnyRole } = useAuth();
  return <>{hasAnyRole(roles) ? children : fallback}</>;
}

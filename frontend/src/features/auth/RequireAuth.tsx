// src/features/auth/RequireAuth.tsx
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";

export function RequireAuth() {
  const { token } = useAuth(); 
  const loc = useLocation();
  if (!token) {
    return <Navigate to={`/auth?from=${encodeURIComponent(loc.pathname)}`} replace />;
  }
  return <Outlet />;
}

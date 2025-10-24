import { Navigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";
export default function Protected({ children }:{children:React.ReactNode}){
  const { token } = useAuth();
  if (!token) return <Navigate to="/auth?tab=login" replace />;
  return <>{children}</>;
}

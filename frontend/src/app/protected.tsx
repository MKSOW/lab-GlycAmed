import { Navigate } from "react-router-dom";
import { useAuth } from "../features/auth/useAuth";

/**
 * 🔒 Ce composant vérifie si un utilisateur est connecté.
 * - S’il a un token → on affiche la page enfant
 * - Sinon → on redirige vers /auth?tab=login 
 */
export default function Protected({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();

  // 🔑 Pas de token => retour à la page de connexion
  if (!token) return <Navigate to="/auth?tab=login" replace />;

  // ✅ Connecté => affiche la page enfant
  return <>{children}</>;
}

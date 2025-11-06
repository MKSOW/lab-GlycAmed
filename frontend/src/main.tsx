import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { useAuth } from "./features/auth/useAuth";

/**
 * 🧠 Ce composant exécute `hydrate()` au démarrage
 * → il recharge le token et les infos utilisateur si dispo.
 */
function Root() {
  const { hydrate } = useAuth();

  // ⚡ au montage de l’app, on hydrate l’état global (auth)
  React.useEffect(() => { hydrate(); }, []);

  return <App />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);

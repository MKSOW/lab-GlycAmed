import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { useAuth } from "./features/auth/useAuth";

/** Monte l’app + hydrate l’auth au démarrage */
function Boot() {
  const { hydrate } = useAuth();
  React.useEffect(() => { hydrate(); }, []);
  return <App />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Boot />
  </React.StrictMode>
);

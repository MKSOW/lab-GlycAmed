import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";

// Initialiser Sentry pour le monitoring d'erreurs (en production uniquement)
if (import.meta.env.PROD) {
  import("@sentry/react").then((Sentry) => {
    Sentry.init({
      dsn: "https://adc67847ddc6d344d025010c74f8fe46@o4510707974930432.ingest.de.sentry.io/4510707986923600",
      environment: "production",
      tracesSampleRate: 0.1,
    });

    // Marquer que Sentry est initialisé (pour l'Error Boundary)
    (window as unknown as Record<string, unknown>).__SENTRY_INITIALIZED__ = true;
    (window as unknown as Record<string, unknown>).__SENTRY__ = Sentry;
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

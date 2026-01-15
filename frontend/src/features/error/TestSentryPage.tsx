/**
 * Page de test pour vérifier que Sentry fonctionne
 * À supprimer ou désactiver en production
 */
import * as Sentry from "@sentry/react";

export default function TestSentryPage() {
  const handleThrowError = () => {
    throw new Error("Test Sentry Error - This is intentional!");
  };

  const handleCaptureMessage = () => {
    Sentry.captureMessage("Test Sentry Message", "info");
    alert("Message envoyé à Sentry!");
  };

  const handleCaptureException = () => {
    try {
      throw new Error("Test Sentry Exception - Intentional");
    } catch (e) {
      Sentry.captureException(e);
      alert("Exception envoyée à Sentry!");
    }
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <h1 className="text-2xl font-semibold mb-6">Test Sentry</h1>
      <p className="text-gray-600 mb-4">
        Cliquez sur les boutons ci-dessous pour tester Sentry. Les erreurs/messages devraient apparaître dans le dashboard Sentry.
      </p>

      <div className="space-y-3">
        <button
          onClick={handleThrowError}
          className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          1. Déclencher une erreur (Error Boundary)
        </button>

        <button
          onClick={handleCaptureMessage}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          2. Envoyer un message
        </button>

        <button
          onClick={handleCaptureException}
          className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
        >
          3. Envoyer une exception
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-4 text-center">
        Les données apparaîtront dans https://sentry.io dans les 1-2 secondes.
      </p>
    </div>
  );
}

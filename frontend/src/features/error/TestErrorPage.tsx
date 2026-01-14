/**
 * Page de test pour vérifier que l'Error Boundary fonctionne
 * À supprimer ou désactiver en production
 */
export default function TestErrorPage() {
  return (
    <div className="max-w-md mx-auto py-10">
      <h1 className="text-2xl font-semibold mb-6">Test Error Boundary</h1>
      <p className="text-gray-600 mb-4">
        Cliquez sur le bouton ci-dessous pour déclencher une erreur et voir l'Error Boundary en action.
      </p>
      <button
        onClick={() => {
          throw new Error('Test Error Boundary - This is intentional!');
        }}
        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
      >
        Déclencher une erreur
      </button>
    </div>
  );
}

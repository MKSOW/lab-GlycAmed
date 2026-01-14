import React, { Component } from 'react';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * Error Boundary - Captures les erreurs React et affiche un message user-friendly
 * Envoie aussi les erreurs à Sentry si configuré
 */
export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by Error Boundary:', error, errorInfo);

    this.setState({
      errorInfo,
    });

    // Envoyer à Sentry si disponible
    const win = window as unknown as Record<string, unknown>;
    if (win.__SENTRY_INITIALIZED__) {
      const Sentry = win.__SENTRY__ as Record<string, unknown>;
      if (typeof Sentry.captureException === 'function') {
        (Sentry.captureException as (error: Error, options: Record<string, unknown>) => void)(error, {
          extra: { componentStack: errorInfo.componentStack },
        });
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
            <div className="mb-4">
              <h1 className="text-2xl font-bold text-red-600">Oups! 😅</h1>
              <p className="text-gray-600 mt-2">Une erreur est survenue</p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
              <p className="text-sm text-red-800">
                {this.state.error?.message || 'Une erreur inattendue s\'est produite'}
              </p>
              {import.meta.env.DEV && this.state.errorInfo && (
                <details className="mt-4 text-xs text-red-700">
                  <summary className="cursor-pointer font-semibold mb-2">
                    Détails techniques (mode dev)
                  </summary>
                  <pre className="whitespace-pre-wrap overflow-auto max-h-48 bg-white p-2 rounded border border-red-200">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>

            <div className="space-y-2">
              <button
                onClick={() => window.location.href = '/'}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Retour à l'accueil
              </button>
              <button
                onClick={() => window.location.reload()}
                className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
              >
                Rafraîchir la page
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-4 text-center">
              L'équipe a été notifiée de cette erreur.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

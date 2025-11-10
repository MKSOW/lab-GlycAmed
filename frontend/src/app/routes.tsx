import React from "react";
import { createBrowserRouter, Outlet, Navigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import DashboardPage from "../features/dashboard/DashboardPage";
import AddPage from "../features/add/AddPage";
import HistoryPage from "../features/history/HistoryPage";
import StatsPage from "../features/stats/StatsPage";
import ReportPage from "../features/report/ReportPage";
import LeaderboardPage from "../features/leaderboard/LeaderboardPage";
import FeedPage from "../features/feed/FeedPage";
import AuthPage from "../features/auth/AuthPage";
import SharePage from "../features/share/SharePage";
import { useAuth } from "../features/auth/useAuth";

/* ---------- Layouts ---------- */

// Layout principal (Navbar + contenu)
// Cache la navbar sur /auth pour éviter les soucis.
function RootLayout() {
  const { user } = useAuth();
  const pathname = window.location.pathname;
  const hideNavbar = pathname.startsWith("/auth");
  return (
    <div className="min-h-screen flex flex-col">
      {!hideNavbar && <Navbar />}
      <main className="flex-1 max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted">
        © 2025 GlycAmed — v0.1
      </footer>
    </div>
  );
}

// Garde privée (redirige vers /auth si non connecté)
function PrivateOnly() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/auth?tab=login" replace />;
  return <Outlet />;
}

/* ---------- Router ---------- */

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: (
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-xl font-semibold mb-2">Oups…</h1>
        <p className="text-muted">Une erreur est survenue lors du rendu de la page.</p>
      </div>
    ),
    children: [
      // PUBLIC
      { index: true, element: <DashboardPage /> },       // / (public)
      { path: "/share", element: <SharePage /> },        // /share (public)
      { path: "/auth", element: <AuthPage /> },          // /auth (public)

      // PRIVÉ
      {
        element: <PrivateOnly />,
        children: [
          { path: "/add", element: <AddPage /> },
          { path: "/history", element: <HistoryPage /> },
          { path: "/stats", element: <StatsPage /> },
          { path: "/report", element: <ReportPage /> },
          { path: "/leaderboard", element: <LeaderboardPage /> },
          { path: "/feed", element: <FeedPage /> },
        ],
      },

      // Fallback
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

import React from "react";
import { createBrowserRouter, Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import DashboardPage from "../features/dashboard/DashboardPage";
import AddPage from "../features/add/AddPage";
import HistoryPage from "../features/history/HistoryPage";
import StatsPage from "../features/stats/StatsPage";
import ReportPage from "../features/report/ReportPage";
import LeaderboardPage from "../features/leaderboard/LeaderboardPage";
import FeedPage from "../features/feed/FeedPage";
import AuthPage from "../features/auth/AuthPage";
import { useAuth } from "../features/auth/useAuth";
import SharePage from "../features/share/SharePage";
import ProfilePage from "../features/profile/ProfilePage";
import TestSentryPage from "../features/error/TestSentryPage";


function LayoutWithNavbar() {
  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto p-4">
        <Outlet />
      </main>
    </>
  );
}

function LayoutWithoutNavbar() {
  return (
    <main className="max-w-6xl mx-auto p-4">
      <Outlet />
    </main>
  );
}

function Protected() {
  const { token } = useAuth();
  if (!token) {
    // on laisse le composant enfant gérer les redirections si besoin
    return <div className="text-sm text-muted">Connexion requise.</div>;
  }
  return <Outlet />;
}

const errorElement = (
  <div className="max-w-3xl mx-auto p-6">
    <h1 className="text-2xl font-semibold mb-2">Oups…</h1>
    <p>Une erreur est survenue lors du rendu de la page.</p>
  </div>
);

export const router = createBrowserRouter([
  // Public (pas de navbar sur /auth)
  {
    element: <LayoutWithoutNavbar />,
    errorElement,
    children: [{ path: "/auth", element: <AuthPage /> }],
  },

  // Public + Navbar — Dashboard accessible sans auth
  {
    element: <LayoutWithNavbar />,
    errorElement,
    children: [
      { path: "/", element: <DashboardPage /> },
      { path: "/share", element: <SharePage /> },
      { path: "/test-sentry", element: <TestSentryPage /> },
    ],
  },

  // Privé + Navbar
  {
    element: <LayoutWithNavbar />,
    errorElement,
    children: [
      {
        element: <Protected />, children: [
          { path: "/add", element: <AddPage /> },
          { path: "/history", element: <HistoryPage /> },
          { path: "/stats", element: <StatsPage /> },
          { path: "/report", element: <ReportPage /> },
          { path: "/leaderboard", element: <LeaderboardPage /> },
          { path: "/feed", element: <FeedPage /> },
          { path: "/profile", element: <ProfilePage /> },
        ]
      },
    ],
  },
]);

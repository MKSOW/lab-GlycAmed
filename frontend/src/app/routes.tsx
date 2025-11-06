import { createBrowserRouter, Navigate } from "react-router-dom";
import Protected from "./protected";
import AppLayout from "./layout";

// Pages
import AuthPage from "../features/auth/AuthPage";
import DashboardPage from "../features/dashboard/DashboardPage";
import AddPage from "../features/add/AddPage";
import HistoryPage from "../features/history/HistoryPage";
import StatsPage from "../features/stats/StatsPage";
import ReportPage from "../features/report/ReportPage";
import LeaderboardPage from "../features/leaderboard/LeaderboardPage";
import FeedPage from "../features/feed/FeedPage";

/**
 * ⚙️ Ici, on utilise `createBrowserRouter` de React Router.
 * On définit les routes principales de ton app :
 * - /auth → page d’inscription + connexion
 * - /login et /register → redirigent vers /auth avec le bon onglet
 * - / → layout protégé contenant toutes les pages internes
 */
export const router = createBrowserRouter([
  // Page Auth unique
  { path: "/auth", element: <AuthPage /> },

  // Redirections automatiques vers l’onglet approprié
  { path: "/login", element: <Navigate to="/auth?tab=login" replace /> },
  { path: "/register", element: <Navigate to="/auth?tab=register" replace /> },

  // ✅ Parent protégé
  {
    path: "/",
    element: (
      <Protected>
        <AppLayout />
      </Protected>
    ),
    children: [
      // 🏠 Page principale
      { index: true, element: <DashboardPage /> },
      { path: "add", element: <AddPage /> },
      { path: "history", element: <HistoryPage /> },
      { path: "stats", element: <StatsPage /> },
      { path: "report", element: <ReportPage /> },
      { path: "leaderboard", element: <LeaderboardPage /> },
      { path: "feed", element: <FeedPage /> },
    ],
  },

  // 🚧 Si une route n’existe pas → redirection vers /
  { path: "*", element: <Navigate to="/" replace /> },
]);

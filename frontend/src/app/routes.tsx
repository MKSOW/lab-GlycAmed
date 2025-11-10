// src/app/routes.tsx
import { createBrowserRouter, Navigate } from "react-router-dom";
import RootLayout from "../components/RootLayout";
import { RequireAuth } from "../features/auth/RequireAuth";

import DashboardPage from "../features/dashboard/DashboardPage";
import AuthPage from "../features/auth/AuthPage";
import AddPage from "../features/add/AddPage";
import HistoryPage from "../features/history/HistoryPage";
import StatsPage from "../features/stats/StatsPage";
import ReportPage from "../features/report/ReportPage";
import LeaderboardPage from "../features/leaderboard/LeaderboardPage";
import FeedPage from "../features/feed/FeedPage";

export const router = createBrowserRouter([
  {
    element: <RootLayout />, // ✅ Navbar toujours rendue
    children: [
      // Public
      { path: "/", element: <DashboardPage /> },
      { path: "/auth", element: <AuthPage /> },

      // Privé
      {
        element: <RequireAuth />,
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

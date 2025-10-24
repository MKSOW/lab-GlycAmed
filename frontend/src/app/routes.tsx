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

export const router = createBrowserRouter([
  // Auth unique
  { path: "/auth", element: <AuthPage /> },
  { path: "/login", element: <Navigate to="/auth?tab=login" replace /> },
  { path: "/register", element: <Navigate to="/auth?tab=register" replace /> },

  // Parent protégé (layout + navbar), avec routes enfants 
  {
    path: "/",
    element: (
      <Protected>
        <AppLayout />
      </Protected>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "add", element: <AddPage /> },
      { path: "history", element: <HistoryPage /> },
      { path: "stats", element: <StatsPage /> },
      { path: "report", element: <ReportPage /> },
      { path: "leaderboard", element: <LeaderboardPage /> },
      { path: "feed", element: <FeedPage /> },
    ],
  },

  // 404 simple
  { path: "*", element: <Navigate to="/" replace /> },
]);

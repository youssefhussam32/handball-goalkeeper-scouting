
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";

import DashboardPage from "./components/pages/DashboardPage";
import LiveScoutingPage from "./components/pages/LiveScoutingPage";
import MatchInfoPage from "./components/pages/MatchInfoPage";
import MatchHistoryPage from "./components/pages/MatchHistoryPage";
import StatisticsPage from "./components/pages/StatisticsPage";
import ShotTypeAnalysisPage from "./components/pages/ShotTypeAnalysisPage";
import MatchComparisonPage from "./components/pages/MatchComparisonPage";
import GoalkeeperRankingsPage from "./components/pages/GoalkeeperRankingsPage";
import MatchReportsPage from "./components/pages/MatchReportsPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate replace to="/match-info" />} />

          <Route path="match-info" element={<MatchInfoPage />} />
          <Route path="match-history" element={<MatchHistoryPage />} />
          <Route path="live-scouting" element={<LiveScoutingPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="shot-type-analysis" element={<ShotTypeAnalysisPage />} />
          <Route path="match-comparison" element={<MatchComparisonPage />} />
          <Route path="goalkeeper-rankings" element={<GoalkeeperRankingsPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="match-reports" element={<MatchReportsPage />} />

          <Route path="*" element={<Navigate replace to="/match-info" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

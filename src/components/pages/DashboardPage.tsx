
import { useMemo } from "react";

import PageHeader from "../ui/PageHeader";
import { useScouting } from "../scouting/ScoutingContext";

import { useDashboardHistory } from "../../hooks/useDashboardHistory";

import { calculateDashboardStatistics } from "../../utils/dashboardStatistics";
import { calculateDashboardHistoryStatistics } from "../../utils/dashboardHistoryStatistics";

import DashboardMatchOverview from "../dashboard/DashboardMatchOverview";
import DashboardPerformance from "../dashboard/DashboardPerformance";
import DashboardGoalkeeperShots from "../dashboard/DashboardGoalkeeperShots";
import DashboardFastbreak from "../dashboard/DashboardFastbreak";
import DashboardLiveScouting from "../dashboard/DashboardLiveScouting";
import DashboardRecentActivity from "../dashboard/DashboardRecentActivity";

import DashboardHistoryOverview from "../dashboard/DashboardHistoryOverview";
import DashboardRecentMatches from "../dashboard/DashboardRecentMatches";
import DashboardGoalkeeperOverview from "../dashboard/DashboardGoalkeeperOverview";
import DashboardDifficultyOverview from "../dashboard/DashboardDifficultyOverview";

export default function DashboardPage() {
  const {
    activeMatch,
    totalPoints,
    events,
    isRunning,
    selectedGoalkeeper,
  } = useScouting();

  const {
    data: historyData,
    isLoading,
    error,
  } = useDashboardHistory();

  const statistics = useMemo(
    () => calculateDashboardStatistics(events),
    [events],
  );

  const historyStatistics = useMemo(
    () => calculateDashboardHistoryStatistics(historyData),
    [historyData],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Your live match and historical scouting performance."
      />

      {/* Current Match */}
      <DashboardMatchOverview
        matchName={activeMatch?.matchName ?? "No match selected"}
        goalkeeperName={selectedGoalkeeper?.name ?? "None selected"}
        totalPoints={totalPoints}
        eventsCount={events.length}
      />

      <DashboardPerformance
        savePercentage={statistics.savePercentage}
        overallSuccessRate={statistics.overallSuccessRate}
        positiveEvents={statistics.positiveEvents}
        negativeEvents={statistics.negativeEvents}
      />

      <DashboardGoalkeeperShots
        totalShots={statistics.goalkeeperShotEvents}
        goalsScored={statistics.goalkeeperGoals}
        shotsMissed={statistics.goalkeeperMisses}
        successRate={statistics.goalkeeperShotSuccessRate}
        points={statistics.goalkeeperShotPoints}
      />

      <DashboardFastbreak
        totalPasses={statistics.fastbreakEvents}
        playerScores={statistics.fastbreakPlayerScores}
        playerDoesntScore={statistics.fastbreakPlayerDoesntScore}
        missedPasses={statistics.fastbreakMissPasses}
        unsuccessfulOutcomes={statistics.fastbreakUnsuccessfulOutcomes}
        successRate={statistics.fastbreakSuccessRate}
        points={statistics.fastbreakPoints}
      />

      <DashboardLiveScouting isRunning={isRunning} />

      <DashboardRecentActivity events={events} />

      {/* Historical Statistics */}
      <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Historical Scouting
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Performance and statistics from all recorded matches.
          </p>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Loading historical statistics...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30">
            {error}
          </div>
        ) : (
          <div className="space-y-6">
            <DashboardHistoryOverview
              statistics={historyStatistics}
            />

            <DashboardRecentMatches
              matches={historyStatistics.recentMatches}
            />

            <DashboardGoalkeeperOverview
              goalkeepers={historyStatistics.goalkeeperOverview}
            />

            <DashboardDifficultyOverview
              statistics={historyStatistics.difficultyOverview}
            />
          </div>
        )}
      </div>
    </div>
  );
}

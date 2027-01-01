
import PageHeader from "../ui/PageHeader";

import ActiveMatchCard from "../statistics/ActiveMatchCard";
import OverallPerformance from "../statistics/OverallPerformance";
import DefensivePerformance from "../statistics/DefensivePerformance";
import DifficultyBreakdown from "../statistics/DifficultyBreakdown";
import ShotTypeBreakdown from "../statistics/ShotTypeBreakdown";
import FastbreakBreakdown from "../statistics/FastbreakBreakdown";
import GoalkeeperShotBreakdown from "../statistics/GoalkeeperShotBreakdown";
import GoalkeeperPerformanceTrends from "../statistics/GoalkeeperPerformanceTrends";

import { useScouting } from "../scouting/ScoutingContext";
import { calculateStatistics } from "../../utils/statistics";

export default function StatisticsPage() {
  const {
    activeMatch,
    selectedGoalkeeper,
    events,
    totalPoints,
    positiveEvents,
    negativeEvents,
  } = useScouting();

  const statistics = calculateStatistics(
    events,
    positiveEvents
  );

  const playerPoints = events.reduce(
    (total, event) => total + (event.playerPoints ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statistics"
        description="Performance analysis for the selected goalkeeper."
      />

      <ActiveMatchCard
        activeMatch={activeMatch}
        selectedGoalkeeper={selectedGoalkeeper}
      />

      <OverallPerformance
        totalPoints={totalPoints}
        totalEvents={events.length}
        overallSuccessRate={statistics.overallSuccessRate}
        positiveEvents={positiveEvents}
        negativeEvents={negativeEvents}
      />

      <DefensivePerformance
        savePercentage={statistics.savePercentage}
        saves={statistics.saves}
        goals={statistics.goals}
        totalAttempts={statistics.totalShotAttempts}
      />

      <DifficultyBreakdown
        statistics={statistics.difficultyStatistics}
      />

      <ShotTypeBreakdown
        shotStatistics={statistics.shotStatistics}
        shotOutCount={statistics.shotOutCount}
        shotOutPoints={statistics.shotOutPoints}
      />

      <FastbreakBreakdown
        totalPasses={statistics.fastbreakEvents.length}
        playerScores={statistics.playerScores}
        playerDoesntScore={statistics.playerDoesntScore}
        missPass={statistics.missPass}
        unsuccessfulOutcomes={statistics.unsuccessfulOutcomes}
        successRate={statistics.fastbreakSuccessRate}
        points={statistics.fastbreakPoints}
        playerPoints={playerPoints}
      />

      <GoalkeeperShotBreakdown
        totalShots={statistics.goalkeeperShotEvents.length}
        goalsScored={statistics.goalkeeperGoals}
        shotsMissed={statistics.goalkeeperMisses}
        successRate={statistics.goalkeeperShotSuccessRate}
        points={statistics.goalkeeperShotPoints}
      />

      <GoalkeeperPerformanceTrends
        selectedGoalkeeper={selectedGoalkeeper}
        currentEvents={events}
      />
    </div>
  );
}


import type { ScoutingEvent } from "../types/scouting";

export interface DashboardStatistics {
  saves: number;
  goals: number;
  positiveEvents: number;
  negativeEvents: number;
  savePercentage: number;
  overallSuccessRate: number;

  goalkeeperShotEvents: number;
  goalkeeperGoals: number;
  goalkeeperMisses: number;
  goalkeeperShotPoints: number;
  goalkeeperShotSuccessRate: number;

  fastbreakEvents: number;
  fastbreakPlayerScores: number;
  fastbreakPlayerDoesntScore: number;
  fastbreakMissPasses: number;
  fastbreakUnsuccessfulOutcomes: number;
  fastbreakPoints: number;
  fastbreakSuccessRate: number;
}

export function calculateDashboardStatistics(
  events: ScoutingEvent[]
): DashboardStatistics {
  const saves = events.filter(
    (event) => event.action === "Save"
  ).length;

  const goals = events.filter(
    (event) => event.action === "Goal"
  ).length;

  const positiveEvents = events.filter(
    (event) => event.points > 0
  ).length;

  const negativeEvents = events.filter(
    (event) => event.points < 0
  ).length;

  const savePercentage =
    saves + goals > 0
      ? Math.round((saves / (saves + goals)) * 100)
      : 0;

  const overallSuccessRate =
    events.length > 0
      ? (positiveEvents / events.length) * 100
      : 0;

  const goalkeeperShotEvents = events.filter(
    (event) => event.shotType === "Goalkeeper Shot"
  );

  const goalkeeperGoals = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Scores"
  ).length;

  const goalkeeperMisses = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Misses"
  ).length;

  const goalkeeperShotPoints = goalkeeperShotEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  const goalkeeperShotSuccessRate =
    goalkeeperShotEvents.length > 0
      ? (goalkeeperGoals / goalkeeperShotEvents.length) * 100
      : 0;

  const fastbreakEvents = events.filter(
    (event) => event.shotType === "Fastbreak Pass"
  );

  const fastbreakPlayerScores = fastbreakEvents.filter(
    (event) => event.action === "Player Scores"
  ).length;

  const fastbreakPlayerDoesntScore = fastbreakEvents.filter(
    (event) => event.action === "Player Doesn't Score"
  ).length;

  const fastbreakMissPasses = fastbreakEvents.filter(
    (event) => event.action === "Miss Pass"
  ).length;

  const fastbreakPoints = fastbreakEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  const fastbreakSuccessRate =
    fastbreakEvents.length > 0
      ? (fastbreakPlayerScores / fastbreakEvents.length) * 100
      : 0;

  return {
    saves,
    goals,
    positiveEvents,
    negativeEvents,
    savePercentage,
    overallSuccessRate,

    goalkeeperShotEvents: goalkeeperShotEvents.length,
    goalkeeperGoals,
    goalkeeperMisses,
    goalkeeperShotPoints,
    goalkeeperShotSuccessRate,

    fastbreakEvents: fastbreakEvents.length,
    fastbreakPlayerScores,
    fastbreakPlayerDoesntScore,
    fastbreakMissPasses,
    fastbreakUnsuccessfulOutcomes:
      fastbreakPlayerDoesntScore + fastbreakMissPasses,
    fastbreakPoints,
    fastbreakSuccessRate,
  };
}

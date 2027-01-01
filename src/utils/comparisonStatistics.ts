
import type {
  ScoutingEvent,
  ShotDifficulty,
} from "../types/scouting";

export const shotTypes = ["9m", "7m", "6m", "Wing"] as const;

export type ComparisonShotType = (typeof shotTypes)[number];

export const difficulties: ShotDifficulty[] = [
  "Easy",
  "Medium",
  "Hard",
];

export interface ShotTypeStatistic {
  type: ComparisonShotType;
  saves: number;
  goals: number;
  attempts: number;
  savePercentage: number;
}

export interface DifficultyStatistic {
  difficulty: ShotDifficulty;
  attempts: number;
  saves: number;
  goals: number;
  points: number;
  savePercentage: number;
}

export interface ComparisonStatistics {
  saves: number;
  goals: number;
  totalShots: number;
  points: number;
  positiveEvents: number;
  overallSuccessRate: number;
  savePercentage: number;
  shotStatistics: ShotTypeStatistic[];
  difficultyStatistics: DifficultyStatistic[];
  totalEvents: number;
  fastbreakTotal: number;
  successfulPasses: number;
  unsuccessfulPasses: number;
  goalkeeperShotAttempts: number;
  goalkeeperGoals: number;
  goalkeeperMisses: number;
  goalkeeperShotSuccessRate: number;
  shotOutCount: number;
  shotOutPoints: number;
}

export interface ComparisonChartItem {
  type: ComparisonShotType;
  matchASaves: number;
  matchBSaves: number;
  matchAGoals: number;
  matchBGoals: number;
}

export function calculateStatistics(
  events: ScoutingEvent[]
): ComparisonStatistics {
  const saves = events.filter(
    (event) => event.action === "Save"
  ).length;

  const goals = events.filter(
    (event) => event.action === "Goal"
  ).length;

  const totalShots = saves + goals;

  const points = events.reduce(
    (total, event) => total + event.points,
    0
  );

  const positiveEvents = events.filter(
    (event) => event.points > 0
  ).length;

  const overallSuccessRate =
    events.length > 0
      ? (positiveEvents / events.length) * 100
      : 0;

  const savePercentage =
    totalShots > 0 ? (saves / totalShots) * 100 : 0;

  const shotStatistics: ShotTypeStatistic[] = shotTypes.map(
    (type) => {
      const typeEvents = events.filter(
        (event) => event.shotType === type
      );

      const typeSaves = typeEvents.filter(
        (event) => event.action === "Save"
      ).length;

      const typeGoals = typeEvents.filter(
        (event) => event.action === "Goal"
      ).length;

      const attempts = typeSaves + typeGoals;

      return {
        type,
        saves: typeSaves,
        goals: typeGoals,
        attempts,
        savePercentage:
          attempts > 0 ? (typeSaves / attempts) * 100 : 0,
      };
    }
  );

  // Compare Easy, Medium, and Hard defensive shots.
  // Older events without difficulty are counted as Medium.
  const difficultyStatistics: DifficultyStatistic[] =
    difficulties.map((difficulty) => {
      const difficultyEvents = events.filter(
        (event) =>
          shotTypes.includes(
            event.shotType as ComparisonShotType
          ) &&
          (event.difficulty ?? "Medium") === difficulty &&
          (event.action === "Save" || event.action === "Goal")
      );

      const difficultySaves = difficultyEvents.filter(
        (event) => event.action === "Save"
      ).length;

      const difficultyGoals = difficultyEvents.filter(
        (event) => event.action === "Goal"
      ).length;

      const attempts = difficultySaves + difficultyGoals;

      return {
        difficulty,
        attempts,
        saves: difficultySaves,
        goals: difficultyGoals,
        points: difficultyEvents.reduce(
          (total, event) => total + event.points,
          0
        ),
        savePercentage:
          attempts > 0
            ? (difficultySaves / attempts) * 100
            : 0,
      };
    });

  const fastbreakEvents = events.filter(
    (event) => event.shotType === "Fastbreak Pass"
  );

  const goalkeeperShotEvents = events.filter(
    (event) => event.shotType === "Goalkeeper Shot"
  );

  const goalkeeperGoals = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Scores"
  ).length;

  const goalkeeperMisses = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Misses"
  ).length;

  // Independent Shot Out / Crossbar statistics.
  const shotOutEvents = events.filter(
    (event) => event.shotType === "Shot Out / Crossbar"
  );

  const shotOutCount = shotOutEvents.length;

  const shotOutPoints = shotOutEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  return {
    saves,
    goals,
    totalShots,
    points,
    positiveEvents,
    overallSuccessRate,
    savePercentage,
    shotStatistics,
    difficultyStatistics,
    totalEvents: events.length,
    fastbreakTotal: fastbreakEvents.length,
    successfulPasses: fastbreakEvents.filter(
      (event) => event.action === "Player Scores"
    ).length,
    unsuccessfulPasses: fastbreakEvents.filter(
      (event) =>
        event.action === "Miss Pass" ||
        event.action === "Player Doesn't Score"
    ).length,
    goalkeeperShotAttempts: goalkeeperShotEvents.length,
    goalkeeperGoals,
    goalkeeperMisses,
    goalkeeperShotSuccessRate:
      goalkeeperShotEvents.length > 0
        ? (goalkeeperGoals / goalkeeperShotEvents.length) * 100
        : 0,
    shotOutCount,
    shotOutPoints,
  };
}

export function createComparisonChartData(
  statisticsA: ComparisonStatistics,
  statisticsB: ComparisonStatistics
): ComparisonChartItem[] {
  return shotTypes.map((type) => {
    const itemA = statisticsA.shotStatistics.find(
      (item) => item.type === type
    );

    const itemB = statisticsB.shotStatistics.find(
      (item) => item.type === type
    );

    return {
      type,
      matchASaves: itemA?.saves ?? 0,
      matchBSaves: itemB?.saves ?? 0,
      matchAGoals: itemA?.goals ?? 0,
      matchBGoals: itemB?.goals ?? 0,
    };
  });
}

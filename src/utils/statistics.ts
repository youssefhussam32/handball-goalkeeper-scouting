
import type {
  ScoutingEvent,
  ShotDifficulty,
} from "../types/scouting";

const defensiveShotTypes = ["9m", "7m", "6m", "Wing"] as const;

export type DefensiveShotType = (typeof defensiveShotTypes)[number];

const isSave = (event: ScoutingEvent) =>
  event.action === "Save" ||
  event.action === "Goalkeeper Saves";

const isFastbreakGoalkeeperSave = (event: ScoutingEvent) =>
  event.shotType === "Fastbreak Pass" &&
  event.action === "Goalkeeper Saves";

export interface ShotStatistic {
  type: DefensiveShotType;
  attempts: number;
  points: number;
  saves: number;
  goals: number;
}

export interface DifficultyStatistic {
  difficulty: ShotDifficulty;
  attempts: number;
  saves: number;
  goals: number;
  points: number;
  savePercentage: string;
}

export interface StatisticsData {
  defensiveEvents: ScoutingEvent[];
  saves: number;
  goals: number;
  totalShotAttempts: number;
  savePercentage: string;
  overallSuccessRate: string;
  shotStatistics: ShotStatistic[];
  difficultyStatistics: DifficultyStatistic[];

  shotOutEvents: ScoutingEvent[];
  shotOutCount: number;
  shotOutPoints: number;

  fastbreakEvents: ScoutingEvent[];
  playerScores: number;
  playerDoesntScore: number;
  missPass: number;
  unsuccessfulOutcomes: number;
  fastbreakPoints: number;
  fastbreakSuccessRate: string;

  goalkeeperShotEvents: ScoutingEvent[];
  goalkeeperGoals: number;
  goalkeeperMisses: number;
  goalkeeperShotPoints: number;
  goalkeeperShotSuccessRate: string;
}

export function calculateStatistics(
  events: ScoutingEvent[],
  positiveEvents: number
): StatisticsData {
  // Normal defensive shot statistics.
  const defensiveEvents = events.filter((event) =>
    defensiveShotTypes.includes(
      event.shotType as DefensiveShotType
    )
  );

  // Independent Shot Out / Crossbar events.
  const shotOutEvents = events.filter(
    (event) => event.shotType === "Shot Out / Crossbar"
  );

  const shotOutCount = shotOutEvents.length;

  const shotOutPoints = shotOutEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  // Shot Out / Crossbar counts as a goalkeeper save.
  const normalSaves = defensiveEvents.filter(isSave).length;
  const saves = normalSaves + shotOutCount;

  const goals = defensiveEvents.filter(
    (event) => event.action === "Goal"
  ).length;

  // Includes Shot Out / Crossbar attempts.
  const totalShotAttempts = saves + goals;

  const savePercentage =
    totalShotAttempts > 0
      ? ((saves / totalShotAttempts) * 100).toFixed(1)
      : "0.0";

  // Overall performance.
  const overallSuccessRate =
    events.length > 0
      ? ((positiveEvents / events.length) * 100).toFixed(1)
      : "0.0";

  // Defensive shot types.
  const shotStatistics: ShotStatistic[] = defensiveShotTypes.map(
    (type) => {
      const typeEvents = defensiveEvents.filter(
        (event) => event.shotType === type
      );

      const typeSaves = typeEvents.filter(isSave).length;

      const typeGoals = typeEvents.filter(
        (event) => event.action === "Goal"
      ).length;

      return {
        type,
        attempts: typeSaves + typeGoals,
        points: typeEvents.reduce(
          (total, event) => total + event.points,
          0
        ),
        saves: typeSaves,
        goals: typeGoals,
      };
    }
  );

  // Difficulty statistics.
  // Includes normal defensive shots AND Fastbreak Goalkeeper Saves.
  const difficultyEvents = events.filter(
    (event) =>
      defensiveShotTypes.includes(
        event.shotType as DefensiveShotType
      ) || isFastbreakGoalkeeperSave(event)
  );

  const difficulties: ShotDifficulty[] = [
    "Easy",
    "Medium",
    "Hard",
  ];

  const difficultyStatistics: DifficultyStatistic[] =
    difficulties.map((difficulty) => {
      const matchingEvents = difficultyEvents.filter(
        (event) => (event.difficulty ?? "Medium") === difficulty
      );

      const difficultySaves = matchingEvents.filter(isSave).length;

      const difficultyGoals = matchingEvents.filter(
        (event) => event.action === "Goal"
      ).length;

      const attempts = difficultySaves + difficultyGoals;

      return {
        difficulty,
        attempts,
        saves: difficultySaves,
        goals: difficultyGoals,
        points: matchingEvents.reduce(
          (total, event) => total + event.points,
          0
        ),
        savePercentage:
          attempts > 0
            ? (
                (difficultySaves / attempts) *
                100
              ).toFixed(1)
            : "0.0",
      };
    });

  // Fastbreak Pass statistics.
  const fastbreakEvents = events.filter(
    (event) => event.shotType === "Fastbreak Pass"
  );

  const playerScores = fastbreakEvents.filter(
    (event) => event.action === "Player Scores"
  ).length;

  const playerDoesntScore = fastbreakEvents.filter(
    (event) => event.action === "Player Doesn't Score"
  ).length;

  const missPass = fastbreakEvents.filter(
    (event) => event.action === "Miss Pass"
  ).length;

  const unsuccessfulOutcomes = playerDoesntScore + missPass;

  const fastbreakPoints = fastbreakEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  const fastbreakSuccessRate =
    fastbreakEvents.length > 0
      ? (
          (playerScores / fastbreakEvents.length) *
          100
        ).toFixed(1)
      : "0.0";

  // Goalkeeper Shot statistics.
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
      ? (
          (goalkeeperGoals / goalkeeperShotEvents.length) *
          100
        ).toFixed(1)
      : "0.0";

  return {
    defensiveEvents,
    saves,
    goals,
    totalShotAttempts,
    savePercentage,
    overallSuccessRate,
    shotStatistics,
    difficultyStatistics,

    shotOutEvents,
    shotOutCount,
    shotOutPoints,

    fastbreakEvents,
    playerScores,
    playerDoesntScore,
    missPass,
    unsuccessfulOutcomes,
    fastbreakPoints,
    fastbreakSuccessRate,

    goalkeeperShotEvents,
    goalkeeperGoals,
    goalkeeperMisses,
    goalkeeperShotPoints,
    goalkeeperShotSuccessRate,
  };
}

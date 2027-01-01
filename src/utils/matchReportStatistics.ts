
import type {
  ScoutingEvent,
  ShotDifficulty,
} from "../types/scouting";

const shotTypes = ["9m", "7m", "6m", "Wing"] as const;

export interface ShotStatistic {
  type: string;
  saves: number;
  goals: number;
  attempts: number;
  savePercentage: number;
  points: number;
}

export interface DifficultyStatistic {
  difficulty: ShotDifficulty;
  attempts: number;
  saves: number;
  goals: number;
  points: number;
  savePercentage: number;
}

const difficulties: ShotDifficulty[] = ["Easy", "Medium", "Hard"];

export function calculateMatchReportStatistics(
  events: ScoutingEvent[]
) {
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

  const shotStatistics: ShotStatistic[] = shotTypes.map((type) => {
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
      points: typeEvents.reduce(
        (total, event) => total + event.points,
        0
      ),
    };
  });

  // Difficulty applies only to defensive shots.
  const defensiveEvents = events.filter(
    (event) =>
      shotTypes.includes(
        event.shotType as (typeof shotTypes)[number]
      ) &&
      (event.action === "Save" || event.action === "Goal")
  );

  const difficultyStatistics: DifficultyStatistic[] =
    difficulties.map((difficulty) => {
      const difficultyEvents = defensiveEvents.filter(
        (event) => (event.difficulty ?? "Medium") === difficulty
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

  // Independent Shot Out / Crossbar statistics.
  const shotOutEvents = events.filter(
    (event) => event.shotType === "Shot Out / Crossbar"
  );

  const shotOutCount = shotOutEvents.length;

  const shotOutPoints = shotOutEvents.reduce(
    (total, event) => total + event.points,
    0
  );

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

  const goalkeeperShotPoints = goalkeeperShotEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  const goalkeeperShotSuccessRate =
    goalkeeperShotEvents.length > 0
      ? (goalkeeperGoals / goalkeeperShotEvents.length) * 100
      : 0;

  const successfulPasses = fastbreakEvents.filter(
    (event) => event.action === "Player Scores"
  ).length;

  const playerDoesNotScore = fastbreakEvents.filter(
    (event) => event.action === "Player Doesn't Score"
  ).length;

  const missedPasses = fastbreakEvents.filter(
    (event) => event.action === "Miss Pass"
  ).length;

  return {
    saves,
    goals,
    totalShots,
    points,
    positiveEvents,
    overallSuccessRate,
    savePercentage:
      totalShots > 0 ? (saves / totalShots) * 100 : 0,
    totalEvents: events.length,
    shotStatistics,
    difficultyStatistics,

    shotOutCount,
    shotOutPoints,

    fastbreakTotal: fastbreakEvents.length,
    successfulPasses,
    playerDoesNotScore,
    missedPasses,
    fastbreakPoints: fastbreakEvents.reduce(
      (total, event) => total + event.points,
      0
    ),

    goalkeeperShotEvents: goalkeeperShotEvents.length,
    goalkeeperGoals,
    goalkeeperMisses,
    goalkeeperShotPoints,
    goalkeeperShotSuccessRate,
  };
}

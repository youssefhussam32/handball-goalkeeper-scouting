
import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
  ShotDifficulty,
} from "../types/scouting";

const defensiveShotTypes = ["9m", "7m", "6m", "Wing"];

export interface DashboardHistoryInput {
  matches: Match[];
  goalkeepers: Goalkeeper[];
  events: ScoutingEvent[];
}

export interface RecentMatch {
  match: Match;
  eventsCount: number;
  saves: number;
  goals: number;
  goalkeeperNames: string[];
}

export interface GoalkeeperOverview {
  name: string;
  jerseyNumber: string;
  matchesCount: number;
  attempts: number;
  saves: number;
  goals: number;
  points: number;
  savePercentage: number;
}

export interface DifficultyOverview {
  difficulty: ShotDifficulty;
  attempts: number;
  saves: number;
  goals: number;
  points: number;
  savePercentage: number;
}

export interface DashboardHistoryStatistics {
  totalMatches: number;
  totalGoalkeeperRecords: number;
  totalSaves: number;
  totalGoalsConceded: number;
  recentMatches: RecentMatch[];
  goalkeeperOverview: GoalkeeperOverview[];
  difficultyOverview: DifficultyOverview[];
}

export function calculateDashboardHistoryStatistics(
  data: DashboardHistoryInput,
): DashboardHistoryStatistics {
  const { matches, goalkeepers, events } = data;

  const totalSaves = events.filter(
    (event) => event.action === "Save",
  ).length;

  const totalGoalsConceded = events.filter(
    (event) => event.action === "Goal",
  ).length;

  const recentMatches = [...matches]
    .sort((a, b) => {
      const dateComparison = b.matchDate.localeCompare(a.matchDate);

      return dateComparison !== 0
        ? dateComparison
        : b.createdAt - a.createdAt;
    })
    .slice(0, 5)
    .map((match) => {
      const matchEvents = events.filter(
        (event) => event.matchId === match.id,
      );

      const matchGoalkeepers = goalkeepers
        .filter((goalkeeper) => goalkeeper.matchId === match.id)
        .map((goalkeeper) => goalkeeper.name);

      return {
        match,
        eventsCount: matchEvents.length,
        saves: matchEvents.filter(
          (event) => event.action === "Save",
        ).length,
        goals: matchEvents.filter(
          (event) => event.action === "Goal",
        ).length,
        goalkeeperNames: [...new Set(matchGoalkeepers)],
      };
    });

  const goalkeeperGroups = new Map<
    string,
    {
      name: string;
      jerseyNumber: string;
      matchIds: Set<number>;
      attempts: number;
      saves: number;
      goals: number;
      points: number;
    }
  >();

  const goalkeeperById = new Map(
    goalkeepers
      .filter((goalkeeper) => goalkeeper.id !== undefined)
      .map((goalkeeper) => [goalkeeper.id!, goalkeeper]),
  );

  for (const event of events) {
    const goalkeeper = goalkeeperById.get(event.goalkeeperId);

    if (!goalkeeper) continue;

    const normalizedName = goalkeeper.name.trim().toLowerCase();
    const normalizedNumber = goalkeeper.jerseyNumber.trim();

    const key = `${normalizedName}::${normalizedNumber}`;

    let group = goalkeeperGroups.get(key);

    if (!group) {
      group = {
        name: goalkeeper.name,
        jerseyNumber: goalkeeper.jerseyNumber,
        matchIds: new Set<number>(),
        attempts: 0,
        saves: 0,
        goals: 0,
        points: 0,
      };

      goalkeeperGroups.set(key, group);
    }

    group.matchIds.add(event.matchId);
    group.points += event.points;

    if (defensiveShotTypes.includes(event.shotType)) {
      group.attempts += 1;

      if (event.action === "Save") {
        group.saves += 1;
      }

      if (event.action === "Goal") {
        group.goals += 1;
      }
    }
  }

  const goalkeeperOverview: GoalkeeperOverview[] = Array.from(
    goalkeeperGroups.values(),
  )
    .map((group) => ({
      name: group.name,
      jerseyNumber: group.jerseyNumber,
      matchesCount: group.matchIds.size,
      attempts: group.attempts,
      saves: group.saves,
      goals: group.goals,
      points: group.points,
      savePercentage:
        group.attempts > 0
          ? Math.round((group.saves / group.attempts) * 100)
          : 0,
    }))
    .sort((a, b) => b.points - a.points);

  const difficultyLevels: ShotDifficulty[] = [
    "Easy",
    "Medium",
    "Hard",
  ];

  const difficultyOverview: DifficultyOverview[] =
    difficultyLevels.map((difficulty) => {
      const difficultyEvents = events.filter(
        (event) =>
          defensiveShotTypes.includes(event.shotType) &&
          (event.difficulty ?? "Medium") === difficulty,
      );

      const saves = difficultyEvents.filter(
        (event) => event.action === "Save",
      ).length;

      const goals = difficultyEvents.filter(
        (event) => event.action === "Goal",
      ).length;

      return {
        difficulty,
        attempts: difficultyEvents.length,
        saves,
        goals,
        points: difficultyEvents.reduce(
          (total, event) => total + event.points,
          0,
        ),
        savePercentage:
          difficultyEvents.length > 0
            ? Math.round((saves / difficultyEvents.length) * 100)
            : 0,
      };
    });

  return {
    totalMatches: matches.length,
    totalGoalkeeperRecords: goalkeepers.length,
    totalSaves,
    totalGoalsConceded,
    recentMatches,
    goalkeeperOverview,
    difficultyOverview,
  };
}

import type {
  Goalkeeper,
  Match,
  ScoutingEvent,
} from "../types/scouting";

export type RankingMetric =
  | "totalPoints"
  | "careerSavePercentage"
  | "averageMatchSavePercentage"
  | "successRate";

export interface GoalkeeperMatchPerformance {
  matchId: number;
  matchName: string;
  competition: string;
  matchDate: string;
  totalPoints: number;
  saves: number;
  concededGoals: number;
  defensiveAttempts: number;
  savePercentage: number | null;
  totalEvents: number;
  positiveEvents: number;
  successRate: number;
}

export interface GoalkeeperRanking {
  identity: string;
  name: string;
  jerseyNumber: string;
  totalPoints: number;
  matchesPlayed: number;
  totalEvents: number;
  positiveEvents: number;
  saves: number;
  concededGoals: number;
  defensiveAttempts: number;
  careerSavePercentage: number | null;
  averageMatchSavePercentage: number | null;
  successRate: number;
  matches: GoalkeeperMatchPerformance[];
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase();
}

function getIdentity(goalkeeper: Goalkeeper): string {
  return `${normalize(goalkeeper.name)}::${normalize(
    goalkeeper.jerseyNumber,
  )}`;
}

export function calculateGoalkeeperRankings(
  goalkeepers: Goalkeeper[],
  events: ScoutingEvent[],
  matches: Match[],
): GoalkeeperRanking[] {
  const matchById = new Map<number, Match>();

  for (const match of matches) {
    if (match.id !== undefined) {
      matchById.set(match.id, match);
    }
  }

  const goalkeeperById = new Map<number, Goalkeeper>();

  for (const goalkeeper of goalkeepers) {
    if (goalkeeper.id !== undefined) {
      goalkeeperById.set(goalkeeper.id, goalkeeper);
    }
  }

  const grouped = new Map<
    string,
    {
      name: string;
      jerseyNumber: string;
      eventsByMatch: Map<number, ScoutingEvent[]>;
    }
  >();

  for (const event of events) {
    const goalkeeper = goalkeeperById.get(event.goalkeeperId);

    if (!goalkeeper || event.matchId === undefined) {
      continue;
    }

    const identity = getIdentity(goalkeeper);

    let entry = grouped.get(identity);

    if (!entry) {
      entry = {
        name: goalkeeper.name,
        jerseyNumber: goalkeeper.jerseyNumber,
        eventsByMatch: new Map(),
      };

      grouped.set(identity, entry);
    }

    const matchEvents =
      entry.eventsByMatch.get(event.matchId) ?? [];

    matchEvents.push(event);
    entry.eventsByMatch.set(event.matchId, matchEvents);
  }

  const rankings: GoalkeeperRanking[] = [];

  for (const [identity, entry] of grouped) {
    const matchPerformances: GoalkeeperMatchPerformance[] = [];

    for (const [matchId, matchEvents] of entry.eventsByMatch) {
      const match = matchById.get(matchId);

      if (!match) continue;

      const saves = matchEvents.filter(
        (event) =>
          event.shotType !== "Fastbreak Pass" &&
          event.shotType !== "Goalkeeper Shot" &&
          event.action === "Save",
      ).length;

      const concededGoals = matchEvents.filter(
        (event) =>
          event.shotType !== "Fastbreak Pass" &&
          event.shotType !== "Goalkeeper Shot" &&
          event.action === "Goal",
      ).length;

      const defensiveAttempts = saves + concededGoals;

      const totalPoints = matchEvents.reduce(
        (sum, event) => sum + (Number(event.points) || 0),
        0,
      );

      const positiveEvents = matchEvents.filter(
        (event) => event.points > 0,
      ).length;

      const totalEvents = matchEvents.length;

      matchPerformances.push({
        matchId,
        matchName: match.matchName,
        competition: match.competition,
        matchDate: match.matchDate,
        totalPoints,
        saves,
        concededGoals,
        defensiveAttempts,
        savePercentage:
          defensiveAttempts > 0
            ? (saves / defensiveAttempts) * 100
            : null,
        totalEvents,
        positiveEvents,
        successRate:
          totalEvents > 0
            ? (positiveEvents / totalEvents) * 100
            : 0,
      });
    }

    matchPerformances.sort((a, b) =>
      b.matchDate.localeCompare(a.matchDate),
    );

    const totalPoints = matchPerformances.reduce(
      (sum, match) => sum + match.totalPoints,
      0,
    );

    const totalEvents = matchPerformances.reduce(
      (sum, match) => sum + match.totalEvents,
      0,
    );

    const positiveEvents = matchPerformances.reduce(
      (sum, match) => sum + match.positiveEvents,
      0,
    );

    const saves = matchPerformances.reduce(
      (sum, match) => sum + match.saves,
      0,
    );

    const concededGoals = matchPerformances.reduce(
      (sum, match) => sum + match.concededGoals,
      0,
    );

    const defensiveAttempts = saves + concededGoals;

    const matchesWithDefensiveAttempts =
      matchPerformances.filter(
        (match) => match.savePercentage !== null,
      );

    const averageMatchSavePercentage =
      matchesWithDefensiveAttempts.length > 0
        ? matchesWithDefensiveAttempts.reduce(
            (sum, match) => sum + (match.savePercentage ?? 0),
            0,
          ) / matchesWithDefensiveAttempts.length
        : null;

    rankings.push({
      identity,
      name: entry.name,
      jerseyNumber: entry.jerseyNumber,
      totalPoints,
      matchesPlayed: matchPerformances.length,
      totalEvents,
      positiveEvents,
      saves,
      concededGoals,
      defensiveAttempts,
      careerSavePercentage:
        defensiveAttempts > 0
          ? (saves / defensiveAttempts) * 100
          : null,
      averageMatchSavePercentage,
      successRate:
        totalEvents > 0
          ? (positiveEvents / totalEvents) * 100
          : 0,
      matches: matchPerformances,
    });
  }

  return rankings;
}

export function getRankingValue(
  goalkeeper: GoalkeeperRanking,
  metric: RankingMetric,
): number {
  switch (metric) {
    case "totalPoints":
      return goalkeeper.totalPoints;

    case "careerSavePercentage":
      return goalkeeper.careerSavePercentage ?? -1;

    case "averageMatchSavePercentage":
      return goalkeeper.averageMatchSavePercentage ?? -1;

    case "successRate":
      return goalkeeper.successRate;
  }
}

export function sortGoalkeeperRankings(
  rankings: GoalkeeperRanking[],
  metric: RankingMetric,
): GoalkeeperRanking[] {
  return [...rankings].sort((a, b) => {
    const difference =
      getRankingValue(b, metric) - getRankingValue(a, metric);

    if (difference !== 0) return difference;

    return b.matchesPlayed - a.matchesPlayed;
  });
}
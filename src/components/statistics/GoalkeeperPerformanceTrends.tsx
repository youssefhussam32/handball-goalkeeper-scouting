
import { useEffect, useMemo, useState } from "react";

import { db } from "../../db/database";

import type {
  Goalkeeper,
  Match,
  ScoutingEvent,
} from "../../types/scouting";

interface GoalkeeperPerformanceTrendsProps {
  selectedGoalkeeper: Goalkeeper | null;
  currentEvents: ScoutingEvent[];
}

interface MatchPerformance {
  match: Match;
  totalEvents: number;
  totalPoints: number;
  saves: number;
  goals: number;
  savePercentage: number;
  successRate: number;
}

interface TrendsData {
  performances: MatchPerformance[];
  totalMatches: number;
  totalEvents: number;
  totalSaves: number;
  totalGoals: number;
  averagePoints: number;
  careerSavePercentage: number;
  averageMatchSavePercentage: number;
  averageSuccessRate: number;
}

function calculateMatchPerformance(
  match: Match,
  events: ScoutingEvent[]
): MatchPerformance {
  const saves = events.filter(
    (event) => event.action === "Save"
  ).length;

  const goals = events.filter(
    (event) => event.action === "Goal"
  ).length;

  const defensiveAttempts = saves + goals;

  const positiveEvents = events.filter(
    (event) => event.points > 0
  ).length;

  return {
    match,
    totalEvents: events.length,
    totalPoints: events.reduce(
      (total, event) => total + event.points,
      0
    ),
    saves,
    goals,
    savePercentage:
      defensiveAttempts > 0
        ? (saves / defensiveAttempts) * 100
        : 0,
    successRate:
      events.length > 0
        ? (positiveEvents / events.length) * 100
        : 0,
  };
}

function formatDate(date: string) {
  if (!date) return "Unknown date";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function GoalkeeperPerformanceTrends({
  selectedGoalkeeper,
  currentEvents,
}: GoalkeeperPerformanceTrendsProps) {
  const [performances, setPerformances] = useState<
    MatchPerformance[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPerformanceHistory() {
      if (!selectedGoalkeeper) {
        setPerformances([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const normalize = (value: string) =>
          value.trim().toLowerCase();

        const goalkeeperName = normalize(
          selectedGoalkeeper.name
        );

        const jerseyNumber = normalize(
          selectedGoalkeeper.jerseyNumber
        );

        // Include active and archived records belonging
        // to the same goalkeeper across different matches.
        const allGoalkeepers = await db.goalkeepers.toArray();

        const matchingGoalkeepers = allGoalkeepers.filter(
          (goalkeeper) =>
            normalize(goalkeeper.name) === goalkeeperName &&
            normalize(goalkeeper.jerseyNumber) === jerseyNumber
        );

        const goalkeeperIds = matchingGoalkeepers
          .map((goalkeeper) => goalkeeper.id)
          .filter((id): id is number => id !== undefined);

        if (goalkeeperIds.length === 0) {
          if (!cancelled) {
            setPerformances([]);
          }
          return;
        }

        const allEvents = await db.events
          .where("goalkeeperId")
          .anyOf(goalkeeperIds)
          .toArray();

        const matchIds = [
          ...new Set(allEvents.map((event) => event.matchId)),
        ];

        if (matchIds.length === 0) {
          if (!cancelled) {
            setPerformances([]);
          }
          return;
        }

        const matches = await db.matches.bulkGet(matchIds);

        const matchMap = new Map<number, Match>();

        matches.forEach((match) => {
          if (match?.id !== undefined) {
            matchMap.set(match.id, match);
          }
        });

        const groupedEvents = new Map<number, ScoutingEvent[]>();

        allEvents.forEach((event) => {
          const existing =
            groupedEvents.get(event.matchId) ?? [];

          existing.push(event);

          groupedEvents.set(event.matchId, existing);
        });

        const results: MatchPerformance[] = [];

        groupedEvents.forEach((matchEvents, matchId) => {
          const match = matchMap.get(matchId);

          if (!match) return;

          results.push(
            calculateMatchPerformance(match, matchEvents)
          );
        });

        results.sort((a, b) => {
          const dateComparison =
            a.match.matchDate.localeCompare(b.match.matchDate);

          if (dateComparison !== 0) {
            return dateComparison;
          }

          return a.match.createdAt - b.match.createdAt;
        });

        if (!cancelled) {
          setPerformances(results);
        }
      } catch (err) {
        console.error(
          "Failed to load goalkeeper performance history:",
          err
        );

        if (!cancelled) {
          setError(
            "Could not load goalkeeper performance history."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPerformanceHistory();

    return () => {
      cancelled = true;
    };
  }, [
    selectedGoalkeeper?.id,
    selectedGoalkeeper?.name,
    selectedGoalkeeper?.jerseyNumber,
    currentEvents,
  ]);

  const trends = useMemo<TrendsData>(() => {
    const totalMatches = performances.length;

    const totalEvents = performances.reduce(
      (total, item) => total + item.totalEvents,
      0
    );

    const totalSaves = performances.reduce(
      (total, item) => total + item.saves,
      0
    );

    const totalGoals = performances.reduce(
      (total, item) => total + item.goals,
      0
    );

    const averagePoints =
      totalMatches > 0
        ? performances.reduce(
            (total, item) => total + item.totalPoints,
            0
          ) / totalMatches
        : 0;

    // Career Save % uses combined career totals.
    const totalDefensiveAttempts = totalSaves + totalGoals;

    const careerSavePercentage =
      totalDefensiveAttempts > 0
        ? (totalSaves / totalDefensiveAttempts) * 100
        : 0;

    // Average Match Save % gives every match equal weight.
    const matchesWithDefensiveAttempts = performances.filter(
      (item) => item.saves + item.goals > 0
    );

    const averageMatchSavePercentage =
      matchesWithDefensiveAttempts.length > 0
        ? matchesWithDefensiveAttempts.reduce(
            (total, item) => total + item.savePercentage,
            0
          ) / matchesWithDefensiveAttempts.length
        : 0;

    const averageSuccessRate =
      totalMatches > 0
        ? performances.reduce(
            (total, item) => total + item.successRate,
            0
          ) / totalMatches
        : 0;

    return {
      performances,
      totalMatches,
      totalEvents,
      totalSaves,
      totalGoals,
      averagePoints,
      careerSavePercentage,
      averageMatchSavePercentage,
      averageSuccessRate,
    };
  }, [performances]);

  const chartPerformances = performances.slice(-10);

  const maximumPoints = Math.max(
    1,
    ...chartPerformances.map((item) => item.totalPoints)
  );

  if (!selectedGoalkeeper) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Goalkeeper Performance Trends
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Select a goalkeeper to view performance across previous matches.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Goalkeeper Performance Trends
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Historical performance across all recorded matches.
        </p>

        <p className="mt-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
          {selectedGoalkeeper.name} #{selectedGoalkeeper.jerseyNumber}
        </p>
      </div>

      {loading && (
        <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          Loading performance history...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {!loading && !error && trends.totalMatches === 0 && (
        <div className="rounded-xl bg-slate-50 p-6 text-center dark:bg-slate-800">
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            No historical performance found
          </p>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Performance trends will appear after this goalkeeper has recorded events in matches.
          </p>
        </div>
      )}

      {!loading && !error && trends.totalMatches > 0 && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Matches
              </p>

              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                {trends.totalMatches}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Average Points
              </p>

              <p className="mt-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
                {trends.averagePoints.toFixed(1)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Career Save %
              </p>

              <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {trends.careerSavePercentage.toFixed(1)}%
              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {trends.totalSaves} saves / {trends.totalSaves + trends.totalGoals} shots
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Average Match Save %
              </p>

              <p className="mt-2 text-2xl font-bold text-teal-600 dark:text-teal-400">
                {trends.averageMatchSavePercentage.toFixed(1)}%
              </p>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Equal weight per match
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Average Success %
              </p>

              <p className="mt-2 text-2xl font-bold text-purple-600 dark:text-purple-400">
                {trends.averageSuccessRate.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Points chart */}
          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-5">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Points Per Match
              </h3>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Showing the latest {chartPerformances.length} matches.
              </p>
            </div>

            <div className="flex h-48 items-end gap-2 overflow-x-auto pb-2">
              {chartPerformances.map((performance, index) => {
                const height = Math.max(
                  4,
                  (Math.max(0, performance.totalPoints) /
                    maximumPoints) *
                    100
                );

                return (
                  <div
                    key={`${performance.match.id}-${index}`}
                    className="flex h-full min-w-10 flex-1 flex-col items-center justify-end gap-2"
                    title={`${performance.match.matchName}: ${performance.totalPoints} points`}
                  >
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {performance.totalPoints}
                    </span>

                    <div className="flex h-full w-full items-end">
                      <div
                        className="w-full rounded-t-md bg-blue-500 transition-all duration-300"
                        style={{ height: `${height}%` }}
                      />
                    </div>

                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {formatDate(
                        performance.match.matchDate
                      ).split(" ")[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Match history table */}
          <div>
            <div className="mb-3">
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Match-by-Match Performance
              </h3>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {trends.totalEvents} recorded events across all matches.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Match</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Events</th>
                    <th className="px-4 py-3">Points</th>
                    <th className="px-4 py-3">Saves</th>
                    <th className="px-4 py-3">Save %</th>
                    <th className="px-4 py-3">Success %</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[...performances].reverse().map((performance) => {
                    const matchName =
                      performance.match.matchName ||
                      `${performance.match.homeTeam} vs ${performance.match.awayTeam}`;

                    return (
                      <tr
                        key={performance.match.id}
                        className="text-slate-700 dark:text-slate-300"
                      >
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                          {matchName}
                        </td>

                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatDate(
                            performance.match.matchDate
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {performance.totalEvents}
                        </td>

                        <td className="px-4 py-3 font-semibold text-blue-600 dark:text-blue-400">
                          {performance.totalPoints}
                        </td>

                        <td className="px-4 py-3">
                          {performance.saves}
                        </td>

                        <td className="px-4 py-3 font-medium text-emerald-600 dark:text-emerald-400">
                          {performance.savePercentage.toFixed(1)}%
                        </td>

                        <td className="px-4 py-3 font-medium text-purple-600 dark:text-purple-400">
                          {performance.successRate.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}


import { Fragment, useEffect, useMemo, useState } from "react";
import {
  Award,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Crown,
  Medal,
  RefreshCw,
  Shield,
  Target,
  Trophy,
  Users,
} from "lucide-react";

import PageHeader from "../ui/PageHeader";
import { useLanguage } from "../../i18n/LanguageContext";
import { db } from "../../db/database";

import {
  calculateGoalkeeperRankings,
  sortGoalkeeperRankings,
  type GoalkeeperRanking,
  type RankingMetric,
} from "../../utils/goalkeeperRankings";

const MINIMUM_MATCHES = 3;

function formatPercentage(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}%`;
}

function formatDate(value: string): string {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString();
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  active,
  onClick,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof Trophy;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border p-4 text-left transition ${
        active
          ? "border-blue-300 bg-blue-50 shadow-sm"
          : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">
            {title}
          </p>

          <p className="mt-2 truncate text-xl font-bold text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`rounded-lg p-2.5 ${
            active
              ? "bg-blue-100 text-blue-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </button>
  );
}

function Podium({
  rankings,
  metric,
}: {
  rankings: GoalkeeperRanking[];
  metric: RankingMetric;
}) {
  const ordered = rankings.slice(0, 3);

  if (ordered.length === 0) return null;

  const positions = [
    { position: 2, style: "border-slate-300 bg-slate-50", icon: Medal },
    { position: 1, style: "border-amber-300 bg-amber-50", icon: Crown },
    { position: 3, style: "border-orange-200 bg-orange-50", icon: Award },
  ];

  const displayed = [
    ordered[1],
    ordered[0],
    ordered[2],
  ].filter(Boolean);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <Trophy className="text-amber-500" size={20} />
        <h2 className="font-semibold text-slate-900">
          Top Goalkeepers
        </h2>
      </div>

      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-3">
        {displayed.map((goalkeeper) => {
          const position = positions.find(
            (item) => item.position === ordered.indexOf(goalkeeper) + 1,
          );

          if (!position) return null;

          const Icon = position.icon;
          const rank = ordered.indexOf(goalkeeper) + 1;

          return (
            <div
              key={goalkeeper.identity}
              className={`rounded-xl border p-4 text-center ${position.style} ${
                rank === 1 ? "sm:-translate-y-2" : ""
              }`}
            >
              <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-white shadow-sm">
                <Icon
                  size={21}
                  className={
                    rank === 1
                      ? "text-amber-500"
                      : rank === 2
                        ? "text-slate-500"
                        : "text-orange-600"
                  }
                />
              </div>

              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                {rank === 1
                  ? "1st Place"
                  : rank === 2
                    ? "2nd Place"
                    : "3rd Place"}
              </p>

              <p className="mt-1 truncate font-bold text-slate-900">
                {goalkeeper.name}
              </p>

              <p className="text-xs text-slate-500">
                #{goalkeeper.jerseyNumber || "—"}
              </p>

              <p className="mt-3 text-2xl font-black text-slate-900">
                {metric === "totalPoints"
                  ? goalkeeper.totalPoints
                  : formatPercentage(
                      metric === "careerSavePercentage"
                        ? goalkeeper.careerSavePercentage
                        : metric === "averageMatchSavePercentage"
                          ? goalkeeper.averageMatchSavePercentage
                          : goalkeeper.successRate,
                    )}
              </p>

              <p className="text-xs text-slate-500">
                {metric === "totalPoints" ? "Points" : "Performance"}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function GoalkeeperProfile({
  goalkeeper,
}: {
  goalkeeper: GoalkeeperRanking;
}) {
  return (
    <div className="border-t border-slate-200 bg-slate-50 p-4">
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs text-slate-500">Career Save %</p>
          <p className="mt-1 font-bold text-slate-900">
            {formatPercentage(goalkeeper.careerSavePercentage)}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs text-slate-500">Average Match Save %</p>
          <p className="mt-1 font-bold text-slate-900">
            {formatPercentage(
              goalkeeper.averageMatchSavePercentage,
            )}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs text-slate-500">Overall Success %</p>
          <p className="mt-1 font-bold text-slate-900">
            {formatPercentage(goalkeeper.successRate)}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs text-slate-500">Defensive Saves</p>
          <p className="mt-1 font-bold text-slate-900">
            {goalkeeper.saves} / {goalkeeper.defensiveAttempts}
          </p>
        </div>
      </div>

      <h3 className="mb-3 text-sm font-semibold text-slate-800">
        Match-by-Match Performance
      </h3>

      {goalkeeper.matches.length === 0 ? (
        <p className="text-sm text-slate-500">
          No match performance available.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Match</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Points</th>
                <th className="px-4 py-3 font-semibold">Saves</th>
                <th className="px-4 py-3 font-semibold">Conceded</th>
                <th className="px-4 py-3 font-semibold">Save %</th>
                <th className="px-4 py-3 font-semibold">Success %</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {goalkeeper.matches.map((match) => (
                <tr key={match.matchId}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">
                      {match.matchName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {match.competition || "—"}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(match.matchDate)}
                  </td>

                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {match.totalPoints}
                  </td>

                  <td className="px-4 py-3 text-emerald-700">
                    {match.saves}
                  </td>

                  <td className="px-4 py-3 text-red-600">
                    {match.concededGoals}
                  </td>

                  <td className="px-4 py-3 font-medium text-slate-800">
                    {formatPercentage(match.savePercentage)}
                  </td>

                  <td className="px-4 py-3 text-slate-700">
                    {formatPercentage(match.successRate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function GoalkeeperRankingsPage() {
  const { t } = useLanguage();

  const [allRankings, setAllRankings] = useState<
    GoalkeeperRanking[]
  >([]);

  const [competitions, setCompetitions] = useState<string[]>([]);
  const [selectedCompetition, setSelectedCompetition] =
    useState("all");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [showEveryone, setShowEveryone] = useState(false);
  const [selectedMetric, setSelectedMetric] =
    useState<RankingMetric>("totalPoints");

  const [expandedIdentity, setExpandedIdentity] = useState<
    string | null
  >(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRankings = async () => {
    setIsLoading(true);
    setError("");

    try {
      const [goalkeepers, events, matches] = await Promise.all([
        db.goalkeepers.toArray(),
        db.events.toArray(),
        db.matches.toArray(),
      ]);

      const rankingData = calculateGoalkeeperRankings(
        goalkeepers,
        events,
        matches,
      );

      setAllRankings(rankingData);

      const competitionNames = [
        ...new Set(
          matches
            .map((match) => match.competition.trim())
            .filter(Boolean),
        ),
      ].sort((a, b) => a.localeCompare(b));

      setCompetitions(competitionNames);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load goalkeeper rankings.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadRankings();
  }, []);

  const filteredRankings = useMemo(() => {
    const filtered = allRankings.map((goalkeeper) => {
      const filteredMatches = goalkeeper.matches.filter((match) => {
        const competitionMatches =
          selectedCompetition === "all" ||
          match.competition === selectedCompetition;

        const afterStart =
          !startDate || match.matchDate >= startDate;

        const beforeEnd =
          !endDate || match.matchDate <= endDate;

        return competitionMatches && afterStart && beforeEnd;
      });

      const totalPoints = filteredMatches.reduce(
        (sum, match) => sum + match.totalPoints,
        0,
      );

      const totalEvents = filteredMatches.reduce(
        (sum, match) => sum + match.totalEvents,
        0,
      );

      const positiveEvents = filteredMatches.reduce(
        (sum, match) => sum + match.positiveEvents,
        0,
      );

      const saves = filteredMatches.reduce(
        (sum, match) => sum + match.saves,
        0,
      );

      const concededGoals = filteredMatches.reduce(
        (sum, match) => sum + match.concededGoals,
        0,
      );

      const defensiveAttempts = saves + concededGoals;

      const matchesWithAttempts = filteredMatches.filter(
        (match) => match.savePercentage !== null,
      );

      const averageMatchSavePercentage =
        matchesWithAttempts.length > 0
          ? matchesWithAttempts.reduce(
              (sum, match) => sum + (match.savePercentage ?? 0),
              0,
            ) / matchesWithAttempts.length
          : null;

      return {
        ...goalkeeper,
        matches: filteredMatches,
        matchesPlayed: filteredMatches.length,
        totalPoints,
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
      };
    });

    return filtered.filter(
      (goalkeeper) =>
        goalkeeper.matchesPlayed > 0 &&
        (showEveryone ||
          goalkeeper.matchesPlayed >= MINIMUM_MATCHES),
    );
  }, [
    allRankings,
    selectedCompetition,
    startDate,
    endDate,
    showEveryone,
  ]);

  const sortedRankings = useMemo(
    () =>
      sortGoalkeeperRankings(
        filteredRankings,
        selectedMetric,
      ),
    [filteredRankings, selectedMetric],
  );

  const topGoalkeeper = sortedRankings[0];

  const metricCards: {
    metric: RankingMetric;
    title: string;
    description: string;
    icon: typeof Trophy;
    value: (goalkeeper: GoalkeeperRanking) => string;
  }[] = [
    {
      metric: "totalPoints",
      title: "Total Points Leader",
      description: "Highest combined goalkeeper score",
      icon: Trophy,
      value: (goalkeeper) => `${goalkeeper.totalPoints} pts`,
    },
    {
      metric: "careerSavePercentage",
      title: "Best Career Save %",
      description: "Weighted across all defensive attempts",
      icon: Shield,
      value: (goalkeeper) =>
        formatPercentage(goalkeeper.careerSavePercentage),
    },
    {
      metric: "averageMatchSavePercentage",
      title: "Most Consistent",
      description: "Average of match-by-match save percentages",
      icon: Target,
      value: (goalkeeper) =>
        formatPercentage(
          goalkeeper.averageMatchSavePercentage,
        ),
    },
    {
      metric: "successRate",
      title: "Best Overall Success",
      description: "Positive-point events divided by all events",
      icon: Award,
      value: (goalkeeper) =>
        formatPercentage(goalkeeper.successRate),
    },
  ];

  return (
    <>
      <PageHeader
        title="Goalkeeper Rankings"
        description="Compare goalkeeper performance across your saved matches and competitions."
      />

      <div className="space-y-6">
        {/* Filters */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays size={19} className="text-blue-600" />
              <h2 className="font-semibold text-slate-900">
                Ranking Filters
              </h2>
            </div>

            <button
              type="button"
              onClick={() => void loadRankings()}
              disabled={isLoading}
              className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                Competition
              </span>

              <select
                value={selectedCompetition}
                onChange={(event) =>
                  setSelectedCompetition(event.target.value)
                }
                className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400"
              >
                <option value="all">All Competitions</option>

                {competitions.map((competition) => (
                  <option key={competition} value={competition}>
                    {competition}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                From Date
              </span>

              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-700 outline-none focus:border-blue-400"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600">
                To Date
              </span>

              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-700 outline-none focus:border-blue-400"
              />
            </label>

            <div className="flex items-end">
              <label className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={showEveryone}
                  onChange={(event) =>
                    setShowEveryone(event.target.checked)
                  }
                  className="size-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Show all goalkeepers
              </label>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {showEveryone
              ? "Showing goalkeepers with at least one recorded match."
              : `Only goalkeepers with at least ${MINIMUM_MATCHES} recorded matches are included.`}
          </p>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {t(error)}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading goalkeeper rankings...
          </div>
        ) : (
          <>
            {/* Category Leaders */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Award size={19} className="text-blue-600" />
                <h2 className="font-semibold text-slate-900">
                  Category Leaders
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {metricCards.map((card) => {
                  const leader = sortGoalkeeperRankings(
                    filteredRankings,
                    card.metric,
                  ).find((goalkeeper) =>
                    card.metric === "careerSavePercentage" ||
                    card.metric === "averageMatchSavePercentage"
                      ? card.value(goalkeeper) !== "—"
                      : true,
                  );

                  return (
                    <MetricCard
                      key={card.metric}
                      title={card.title}
                      value={
                        leader
                          ? card.value(leader)
                          : "—"
                      }
                      description={
                        leader
                          ? `${leader.name} · ${card.description}`
                          : card.description
                      }
                      icon={card.icon}
                      active={selectedMetric === card.metric}
                      onClick={() =>
                        setSelectedMetric(card.metric)
                      }
                    />
                  );
                })}
              </div>
            </section>

            {sortedRankings.length > 0 ? (
              <>
                <Podium
                  rankings={sortedRankings}
                  metric={selectedMetric}
                />

                {/* Leaderboard */}
                <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
                    <div className="flex items-center gap-2">
                      <Users size={20} className="text-blue-600" />
                      <div>
                        <h2 className="font-semibold text-slate-900">
                          Goalkeeper Leaderboard
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {sortedRankings.length} goalkeeper
                          {sortedRankings.length === 1 ? "" : "s"} ranked
                        </p>
                      </div>
                    </div>

                    <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                      {selectedMetric === "totalPoints"
                        ? "Ranked by Total Points"
                        : selectedMetric === "careerSavePercentage"
                          ? "Ranked by Career Save %"
                          : selectedMetric ===
                              "averageMatchSavePercentage"
                            ? "Ranked by Average Match Save %"
                            : "Ranked by Overall Success %"}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">
                            Rank
                          </th>
                          <th className="px-5 py-3 font-semibold">
                            Goalkeeper
                          </th>
                          <th className="px-5 py-3 font-semibold">
                            Matches
                          </th>
                          <th className="px-5 py-3 font-semibold">
                            Total Points
                          </th>
                          <th className="px-5 py-3 font-semibold">
                            Career Save %
                          </th>
                          <th className="px-5 py-3 font-semibold">
                            Average Match Save %
                          </th>
                          <th className="px-5 py-3 font-semibold">
                            Success %
                          </th>
                          <th className="px-5 py-3 font-semibold">
                            Profile
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {sortedRankings.map(
                          (goalkeeper, index) => {
                            const isExpanded =
                              expandedIdentity === goalkeeper.identity;

                            return (
                              <Fragment key={goalkeeper.identity}>
                                <tr className="transition hover:bg-slate-50">
                                  <td className="px-5 py-4">
                                    <span
                                      className={`flex size-8 items-center justify-center rounded-full text-xs font-bold ${
                                        index === 0
                                          ? "bg-amber-100 text-amber-700"
                                          : index === 1
                                            ? "bg-slate-200 text-slate-700"
                                            : index === 2
                                              ? "bg-orange-100 text-orange-700"
                                              : "bg-slate-100 text-slate-600"
                                      }`}
                                    >
                                      {index + 1}
                                    </span>
                                  </td>

                                  <td className="px-5 py-4">
                                    <p className="font-semibold text-slate-900">
                                      {goalkeeper.name}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                      Jersey #
                                      {goalkeeper.jerseyNumber || "—"}
                                    </p>
                                  </td>

                                  <td className="px-5 py-4 text-slate-700">
                                    {goalkeeper.matchesPlayed}
                                  </td>

                                  <td className="px-5 py-4 font-bold text-slate-900">
                                    {goalkeeper.totalPoints}
                                  </td>

                                  <td className="px-5 py-4 font-medium text-slate-700">
                                    {formatPercentage(
                                      goalkeeper.careerSavePercentage,
                                    )}
                                  </td>

                                  <td className="px-5 py-4 font-medium text-slate-700">
                                    {formatPercentage(
                                      goalkeeper.averageMatchSavePercentage,
                                    )}
                                  </td>

                                  <td className="px-5 py-4 font-medium text-slate-700">
                                    {formatPercentage(
                                      goalkeeper.successRate,
                                    )}
                                  </td>

                                  <td className="px-5 py-4">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedIdentity(
                                          isExpanded
                                            ? null
                                            : goalkeeper.identity,
                                        )
                                      }
                                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                                    >
                                      {isExpanded
                                        ? "Close"
                                        : "View Profile"}

                                      {isExpanded ? (
                                        <ChevronUp size={14} />
                                      ) : (
                                        <ChevronDown size={14} />
                                      )}
                                    </button>
                                  </td>
                                </tr>

                                {isExpanded && (
                                  <tr>
                                    <td colSpan={8} className="p-0">
                                      <GoalkeeperProfile
                                        goalkeeper={goalkeeper}
                                      />
                                    </td>
                                  </tr>
                                )}
                              </Fragment>
                            );
                          },
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            ) : (
              <section className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <Users
                  size={34}
                  className="mx-auto text-slate-300"
                />

                <h2 className="mt-3 font-semibold text-slate-800">
                  No Goalkeepers to Rank
                </h2>

                <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                  {showEveryone
                    ? "No goalkeeper has recorded events in the selected filters."
                    : `No goalkeeper has at least ${MINIMUM_MATCHES} matches in the selected filters. Enable "Show all goalkeepers" to include everyone.`}
                </p>
              </section>
            )}

            <p className="text-xs leading-relaxed text-slate-500">
              Career Save % is calculated using total saves divided by
              total defensive attempts. Average Match Save % is the
              average of each match's save percentage. Overall Success
              % is positive-point events divided by all recorded events.
            </p>

            {topGoalkeeper && (
              <p className="sr-only">
                Current leader: {topGoalkeeper.name}
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}

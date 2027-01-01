
import type { RecentMatch } from "../../utils/dashboardHistoryStatistics";

interface Props {
  matches: RecentMatch[];
}

export default function DashboardRecentMatches({ matches }: Props) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Recent Matches
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your latest recorded scouting matches.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {matches.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No matches recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {matches.map(({ match, eventsCount, saves, goals, goalkeeperNames }) => (
              <div
                key={match.id}
                className="space-y-3 p-4"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {match.homeTeam || "Home Team"} vs{" "}
                      {match.awayTeam || "Away Team"}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {match.matchName}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {match.matchDate}
                      {match.competition ? ` • ${match.competition}` : ""}
                    </p>
                  </div>

                  <span className="w-fit rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {eventsCount} events
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Saves
                    </p>
                    <p className="mt-1 font-semibold text-green-600">
                      {saves}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Goals conceded
                    </p>
                    <p className="mt-1 font-semibold text-red-500">
                      {goals}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Goalkeepers
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">
                      {goalkeeperNames.length > 0
                        ? goalkeeperNames.join(", ")
                        : "No goalkeeper records"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

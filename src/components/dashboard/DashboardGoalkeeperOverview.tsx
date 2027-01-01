
import type { GoalkeeperOverview } from "../../utils/dashboardHistoryStatistics";

interface Props {
  goalkeepers: GoalkeeperOverview[];
}

export default function DashboardGoalkeeperOverview({
  goalkeepers,
}: Props) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Goalkeeper Overview
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Historical performance across recorded matches.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {goalkeepers.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            No goalkeeper statistics available yet.
          </div>
        ) : (
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Goalkeeper</th>
                <th className="px-4 py-3">Matches</th>
                <th className="px-4 py-3">Attempts</th>
                <th className="px-4 py-3">Saves</th>
                <th className="px-4 py-3">Goals</th>
                <th className="px-4 py-3">Save %</th>
                <th className="px-4 py-3">Points</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {goalkeepers.map((goalkeeper) => (
                <tr
                  key={`${goalkeeper.name}-${goalkeeper.jerseyNumber}`}
                  className="text-slate-700 dark:text-slate-300"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {goalkeeper.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      #{goalkeeper.jerseyNumber}
                    </p>
                  </td>

                  <td className="px-4 py-3">
                    {goalkeeper.matchesCount}
                  </td>

                  <td className="px-4 py-3">
                    {goalkeeper.attempts}
                  </td>

                  <td className="px-4 py-3 font-medium text-green-600">
                    {goalkeeper.saves}
                  </td>

                  <td className="px-4 py-3 font-medium text-red-500">
                    {goalkeeper.goals}
                  </td>

                  <td className="px-4 py-3 font-semibold">
                    {goalkeeper.savePercentage}%
                  </td>

                  <td className="px-4 py-3 font-bold">
                    {goalkeeper.points > 0 ? "+" : ""}
                    {goalkeeper.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

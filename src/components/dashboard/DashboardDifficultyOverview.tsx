
import type { DifficultyOverview } from "../../utils/dashboardHistoryStatistics";

interface Props {
  statistics: DifficultyOverview[];
}

export default function DashboardDifficultyOverview({
  statistics,
}: Props) {
  const difficultyStyles = {
    Easy: {
      color: "text-green-600",
      background: "bg-green-500/10",
    },
    Medium: {
      color: "text-yellow-600",
      background: "bg-yellow-500/10",
    },
    Hard: {
      color: "text-red-600",
      background: "bg-red-500/10",
    },
  };

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Shot Difficulty Overview
        </h2>

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Historical goalkeeper performance by shot difficulty.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {statistics.map((item) => {
          const style = difficultyStyles[item.difficulty];

          return (
            <div
              key={item.difficulty}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className={`font-semibold ${style.color}`}>
                  {item.difficulty}
                </h3>

                <span
                  className={`rounded-lg px-2 py-1 text-xs font-medium ${style.background} ${style.color}`}
                >
                  {item.attempts} attempts
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Saves
                  </p>
                  <p className="mt-1 text-xl font-bold text-green-600">
                    {item.saves}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Goals conceded
                  </p>
                  <p className="mt-1 text-xl font-bold text-red-500">
                    {item.goals}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Save percentage
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    {item.savePercentage}%
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Points
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                    {item.points > 0 ? "+" : ""}
                    {item.points}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

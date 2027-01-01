
import type { DashboardHistoryStatistics } from "../../utils/dashboardHistoryStatistics";

interface Props {
  statistics: DashboardHistoryStatistics;
}

export default function DashboardHistoryOverview({
  statistics,
}: Props) {
  const cards = [
    {
      label: "Total Matches",
      value: statistics.totalMatches,
      description: "Matches recorded",
      color: "text-blue-600",
      background: "bg-blue-500/10",
    },
    {
      label: "Goalkeepers",
      value: statistics.totalGoalkeeperRecords,
      description: "Goalkeeper records",
      color: "text-purple-600",
      background: "bg-purple-500/10",
    },
    {
      label: "Total Saves",
      value: statistics.totalSaves,
      description: "Successful saves",
      color: "text-green-600",
      background: "bg-green-500/10",
    },
    {
      label: "Goals Conceded",
      value: statistics.totalGoalsConceded,
      description: "Goals scored against",
      color: "text-red-600",
      background: "bg-red-500/10",
    },
  ];

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Historical Overview
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Overall statistics from all recorded matches.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div
              className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${card.background}`}
            >
              <span className={`text-xl font-bold ${card.color}`}>
                {card.value}
              </span>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              {card.label}
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {card.value.toLocaleString()}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {card.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

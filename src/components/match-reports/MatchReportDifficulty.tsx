
import type { calculateMatchReportStatistics } from "../../utils/matchReportStatistics";

type MatchReportStatistics = ReturnType<
  typeof calculateMatchReportStatistics
>;

interface MatchReportDifficultyProps {
  statistics: MatchReportStatistics;
}

export default function MatchReportDifficulty({
  statistics,
}: MatchReportDifficultyProps) {
  const difficultyColors = {
    Easy: {
      border: "border-green-200",
      background: "bg-green-50",
      text: "text-green-700",
    },
    Medium: {
      border: "border-blue-200",
      background: "bg-blue-50",
      text: "text-blue-700",
    },
    Hard: {
      border: "border-purple-200",
      background: "bg-purple-50",
      text: "text-purple-700",
    },
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="font-semibold text-slate-900">
          Difficulty Analysis
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Goalkeeper performance against different shot difficulty levels.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {statistics.difficultyStatistics.map((item) => {
          const colors = difficultyColors[item.difficulty];

          return (
            <div
              key={item.difficulty}
              className={`rounded-xl border ${colors.border} ${colors.background} p-4`}
            >
              <h3 className={`font-semibold ${colors.text}`}>
                {item.difficulty}
              </h3>

              <p className="mt-3 text-xs text-slate-500">
                Attempts
              </p>

              <p className="text-2xl font-bold text-slate-900">
                {item.attempts}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500">Saves</p>
                  <p className="text-lg font-semibold text-green-700">
                    {item.saves}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Goals</p>
                  <p className="text-lg font-semibold text-red-600">
                    {item.goals}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Save %</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {item.savePercentage.toFixed(1)}%
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Points</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {item.points > 0 ? `+${item.points}` : item.points}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        Only defensive shots (9m, 7m, 6m, and Wing) are included.
        Events recorded before difficulty tracking are counted as Medium.
      </p>
    </section>
  );
}

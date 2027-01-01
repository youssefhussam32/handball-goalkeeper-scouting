import type { DifficultyStatistic } from "../../utils/statistics";

interface DifficultyBreakdownProps {
  statistics: DifficultyStatistic[];
}

const difficultyStyles = {
  Easy: {
    border: "border-green-200",
    background: "bg-green-50",
    text: "text-green-700",
  },
  Medium: {
    border: "border-amber-200",
    background: "bg-amber-50",
    text: "text-amber-700",
  },
  Hard: {
    border: "border-red-200",
    background: "bg-red-50",
    text: "text-red-700",
  },
};

export default function DifficultyBreakdown({
  statistics,
}: DifficultyBreakdownProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-gray-900">
          Shot Difficulty Breakdown
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Goalkeeper performance against different shot difficulties.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {statistics.map((item) => {
          const style = difficultyStyles[item.difficulty];

          return (
            <div
              key={item.difficulty}
              className={`rounded-xl border p-4 ${style.border} ${style.background}`}
            >
              <h3 className={`mb-4 text-base font-bold ${style.text}`}>
                {item.difficulty}
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Attempts</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {item.attempts}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Save %</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {item.savePercentage}%
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Saves</p>
                  <p className="mt-1 text-lg font-semibold text-green-700">
                    {item.saves}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Goals</p>
                  <p className="mt-1 text-lg font-semibold text-red-700">
                    {item.goals}
                  </p>
                </div>

                <div className="col-span-2 border-t border-gray-200/70 pt-3">
                  <p className="text-xs text-gray-500">Total Points</p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {item.points > 0 ? `+${item.points}` : item.points}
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
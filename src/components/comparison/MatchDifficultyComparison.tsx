import { useLanguage } from "../../i18n/LanguageContext";

type DifficultyStatistic = {
  difficulty: "Easy" | "Medium" | "Hard";
  attempts: number;
  saves: number;
  goals: number;
  points: number;
  savePercentage: number;
};

type Props = {
  statisticsA: DifficultyStatistic[];
  statisticsB: DifficultyStatistic[];
};

export default function MatchDifficultyComparison({
  statisticsA,
  statisticsB,
}: Props) {
  const { t } = useLanguage();

  const difficulties = ["Easy", "Medium", "Hard"] as const;

  const getStatistic = (
    statistics: DifficultyStatistic[],
    difficulty: DifficultyStatistic["difficulty"]
  ) =>
    statistics.find((item) => item.difficulty === difficulty) ?? {
      difficulty,
      attempts: 0,
      saves: 0,
      goals: 0,
      points: 0,
      savePercentage: 0,
    };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("Shot Difficulty Comparison")}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {t(
            "Compare both goalkeepers against Easy, Medium, and Hard shots."
          )}
        </p>
      </div>

      <div className="space-y-5">
        {difficulties.map((difficulty) => {
          const a = getStatistic(statisticsA, difficulty);
          const b = getStatistic(statisticsB, difficulty);

          return (
            <div
              key={difficulty}
              className="overflow-hidden rounded-xl border border-slate-200"
            >
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
                <h3 className="font-semibold text-slate-800">
                  {t(difficulty)} {t("Shots")}
                </h3>
              </div>

              <div className="grid gap-3 p-4 md:grid-cols-2">
                <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                  <p className="mb-3 text-sm font-semibold text-blue-700">
                    {t("Match A")}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <Metric label={t("Attempts")} value={a.attempts} />
                    <Metric label={t("Saves")} value={a.saves} />
                    <Metric label={t("Goals Conceded")} value={a.goals} />
                    <Metric
                      label={t("Save Percentage")}
                      value={`${a.savePercentage.toFixed(1)}%`}
                    />
                    <Metric label={t("Points")} value={a.points} />
                  </div>
                </div>

                <div className="rounded-lg border border-violet-100 bg-violet-50/50 p-4">
                  <p className="mb-3 text-sm font-semibold text-violet-700">
                    {t("Match B")}
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <Metric label={t("Attempts")} value={b.attempts} />
                    <Metric label={t("Saves")} value={b.saves} />
                    <Metric label={t("Goals Conceded")} value={b.goals} />
                    <Metric
                      label={t("Save Percentage")}
                      value={`${b.savePercentage.toFixed(1)}%`}
                    />
                    <Metric label={t("Points")} value={b.points} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        {t(
          "Difficulty comparison includes 9m, 7m, 6m, and Wing shots. Older events without a saved difficulty are counted as Medium."
        )}
      </p>
    </section>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
        {value}
      </p>
    </div>
  );
}
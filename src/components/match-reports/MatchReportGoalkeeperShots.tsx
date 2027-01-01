
import { useLanguage } from "../../i18n/LanguageContext";
import type { calculateMatchReportStatistics } from "../../utils/matchReportStatistics";

type MatchReportStatistics = ReturnType<
  typeof calculateMatchReportStatistics
>;

interface MatchReportGoalkeeperShotsProps {
  statistics: MatchReportStatistics;
}

export default function MatchReportGoalkeeperShots({
  statistics,
}: MatchReportGoalkeeperShotsProps) {
  const { t } = useLanguage();

  const cards = [
    {
      label: "Total Shots",
      value: statistics.goalkeeperShotEvents,
    },
    {
      label: "Goals Scored",
      value: statistics.goalkeeperGoals,
    },
    {
      label: "Shots Missed",
      value: statistics.goalkeeperMisses,
    },
    {
      label: "Success Rate",
      value: `${statistics.goalkeeperShotSuccessRate.toFixed(1)}%`,
    },
    {
      label: "Goalkeeper Shot Points",
      value: statistics.goalkeeperShotPoints,
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">
          {t("Goalkeeper Shot Analysis")}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {t("Direct shooting performance by the goalkeeper.")}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <p className="text-sm font-medium text-slate-500">
              {t(card.label)}
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-500">
        {t(
          "Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100."
        )}
      </p>
    </section>
  );
}

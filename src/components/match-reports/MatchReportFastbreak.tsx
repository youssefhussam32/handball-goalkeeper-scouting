import { useLanguage } from "../../i18n/LanguageContext";
import type { calculateMatchReportStatistics } from "../../utils/matchReportStatistics";

type MatchReportStatistics = ReturnType<
  typeof calculateMatchReportStatistics
>;

interface MatchReportFastbreakProps {
  statistics: MatchReportStatistics;
}

export default function MatchReportFastbreak({
  statistics,
}: MatchReportFastbreakProps) {
  const { t } = useLanguage();

  const items = [
    {
      label: "Total Passes",
      value: statistics.fastbreakTotal,
    },
    {
      label: "Player Scores",
      value: statistics.successfulPasses,
    },
    {
      label: "Player Doesn't Score",
      value: statistics.playerDoesNotScore,
    },
    {
      label: "Miss Pass",
      value: statistics.missedPasses,
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 font-semibold text-slate-900">
        {t("Fastbreak Pass Analysis")}
      </h2>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl bg-slate-50 p-4"
          >
            <p className="text-xs text-slate-500">
              {t(item.label)}
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        {t(
          "Player Doesn't Score and Miss Pass are reported separately because they represent different outcomes."
        )}
      </p>
    </section>
  );
}
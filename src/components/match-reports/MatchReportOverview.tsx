import { LoaderCircle } from "lucide-react";

import { useLanguage } from "../../i18n/LanguageContext";
import type { calculateMatchReportStatistics } from "../../utils/matchReportStatistics";

type MatchReportStatistics = ReturnType<
  typeof calculateMatchReportStatistics
>;

interface MatchReportOverviewProps {
  statistics: MatchReportStatistics;
  isLoadingEvents: boolean;
}

export default function MatchReportOverview({
  statistics,
  isLoadingEvents,
}: MatchReportOverviewProps) {
  const { t } = useLanguage();

  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-semibold text-slate-900">
          {t("Performance Overview")}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {t("Statistics for the selected goalkeeper.")}
        </p>
      </div>

      {isLoadingEvents ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          <LoaderCircle
            size={20}
            className="mx-auto mb-2 animate-spin"
          />
          {t("Loading scouting events...")}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[
            {
              label: "Total Saves",
              value: statistics.saves,
              color: "text-emerald-600",
            },
            {
              label: "Goals Conceded",
              value: statistics.goals,
              color: "text-rose-600",
            },
            {
              label: "Save Percentage",
              value: `${statistics.savePercentage.toFixed(1)}%`,
              color: "text-blue-600",
            },
            {
              label: "Keeper Score",
              value: statistics.points,
              color: "text-violet-600",
            },
            {
              label: "Overall Success Rate",
              value: `${statistics.overallSuccessRate.toFixed(1)}%`,
              color: "text-emerald-600",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {t(item.label)}
              </p>

              <p
                className={`mt-2 text-2xl font-bold tabular-nums ${item.color}`}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
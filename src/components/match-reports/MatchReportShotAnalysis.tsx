
import { useLanguage } from "../../i18n/LanguageContext";
import type { calculateMatchReportStatistics } from "../../utils/matchReportStatistics";

type MatchReportStatistics = ReturnType<
  typeof calculateMatchReportStatistics
>;

interface MatchReportShotAnalysisProps {
  statistics: MatchReportStatistics;
}

export default function MatchReportShotAnalysis({
  statistics,
}: MatchReportShotAnalysisProps) {
  const { t } = useLanguage();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 font-semibold text-slate-900">
        {t("Shot Type Analysis")}
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-3 py-3">{t("Shot Type")}</th>
              <th className="px-3 py-3 text-right">{t("Saves")}</th>
              <th className="px-3 py-3 text-right">{t("Goals")}</th>
              <th className="px-3 py-3 text-right">{t("Attempts")}</th>
              <th className="px-3 py-3 text-right">{t("Save %")}</th>
              <th className="px-3 py-3 text-right">{t("Points")}</th>
            </tr>
          </thead>

          <tbody>
            {statistics.shotStatistics.map((item) => (
              <tr
                key={item.type}
                className="border-b border-slate-100 last:border-0"
              >
                <th className="px-3 py-3 font-semibold text-slate-800">
                  {t(item.type)}
                </th>

                <td className="px-3 py-3 text-right text-emerald-700">
                  {item.saves}
                </td>

                <td className="px-3 py-3 text-right text-rose-600">
                  {item.goals}
                </td>

                <td className="px-3 py-3 text-right">
                  {item.attempts}
                </td>

                <td className="px-3 py-3 text-right font-medium">
                  {item.savePercentage.toFixed(1)}%
                </td>

                <td className="px-3 py-3 text-right">
                  {item.points}
                </td>
              </tr>
            ))}

            <tr className="border-t-2 border-amber-200 bg-amber-50">
              <th className="px-3 py-3 font-semibold text-amber-900">
                {t("Shot Out / Crossbar")}
              </th>

              <td className="px-3 py-3 text-right text-slate-400">
                —
              </td>

              <td className="px-3 py-3 text-right text-slate-400">
                —
              </td>

              <td className="px-3 py-3 text-right font-semibold text-slate-900">
                {statistics.shotOutCount}
              </td>

              <td className="px-3 py-3 text-right text-slate-400">
                —
              </td>

              <td className="px-3 py-3 text-right font-semibold text-amber-800">
                +{statistics.shotOutPoints.toFixed(1)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

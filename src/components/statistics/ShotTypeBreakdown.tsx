
import { useLanguage } from "../../i18n/LanguageContext";
import type { ShotStatistic } from "../../utils/statistics";

interface ShotTypeBreakdownProps {
  shotStatistics: ShotStatistic[];
  shotOutCount: number;
  shotOutPoints: number;
}

export default function ShotTypeBreakdown({
  shotStatistics,
  shotOutCount,
  shotOutPoints,
}: ShotTypeBreakdownProps) {
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-gray-900">
        {t("Shot Type Breakdown")}
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[550px] text-left text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-gray-600">
              <th className="p-3">{t("Shot Type")}</th>
              <th className="p-3">{t("Attempts")}</th>
              <th className="p-3">{t("Saves")}</th>
              <th className="p-3">{t("Goals")}</th>
              <th className="p-3">{t("Points")}</th>
            </tr>
          </thead>

          <tbody>
            {shotStatistics.map((item) => (
              <tr
                key={item.type}
                className="border-b last:border-0"
              >
                <td className="p-3 font-semibold">
                  {t(item.type)}
                </td>

                <td className="p-3">{item.attempts}</td>

                <td className="p-3 text-green-700">
                  {item.saves}
                </td>

                <td className="p-3 text-red-700">
                  {item.goals}
                </td>

                <td className="p-3 font-semibold">
                  {item.points > 0 ? "+" : ""}
                  {item.points}
                </td>
              </tr>
            ))}

            <tr className="border-t-2 border-amber-200 bg-amber-50">
              <td className="p-3 font-semibold text-amber-900">
                {t("Shot Out / Crossbar")}
              </td>

              <td className="p-3 font-semibold">
                {shotOutCount}
              </td>

              <td className="p-3 text-gray-400">—</td>

              <td className="p-3 text-gray-400">—</td>

              <td className="p-3 font-semibold text-amber-800">
                {shotOutPoints > 0 ? "+" : ""}
                {Number(shotOutPoints.toFixed(1))}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

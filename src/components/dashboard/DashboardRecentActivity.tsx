
import type { ScoutingEvent } from "../../types/scouting";
import { useLanguage } from "../../i18n/LanguageContext";

type Props = {
  events: ScoutingEvent[];
};

export default function DashboardRecentActivity({ events }: Props) {
  const { t } = useLanguage();

  const recentEvents = [...events]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">
        {t("Recent Activity")}
      </h2>

      {recentEvents.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">
          {t("No scouting events recorded yet.")}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[450px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-3 pr-4 font-medium">{t("Shot type")}</th>
                <th className="py-3 pr-4 font-medium">{t("Action")}</th>
                <th className="py-3 text-right font-medium">{t("Points")}</th>
              </tr>
            </thead>

            <tbody>
              {recentEvents.map((event, index) => (
                <tr
                  key={event.id ?? `${event.createdAt}-${index}`}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="py-3 pr-4 text-slate-700">
                    {t(event.shotType)}
                  </td>
                  <td className="py-3 pr-4 text-slate-700">
                    {t(event.action)}
                  </td>
                  <td
                    className={`py-3 text-right font-semibold ${
                      event.points > 0
                        ? "text-green-600"
                        : event.points < 0
                          ? "text-red-600"
                          : "text-slate-500"
                    }`}
                  >
                    {event.points > 0 ? "+" : ""}
                    {event.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

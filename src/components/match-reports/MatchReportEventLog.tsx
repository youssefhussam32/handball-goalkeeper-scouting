
import { useLanguage } from "../../i18n/LanguageContext";
import type { ScoutingEvent } from "../../types/scouting";

interface MatchReportEventLogProps {
  events: ScoutingEvent[];
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

export default function MatchReportEventLog({
  events,
}: MatchReportEventLogProps) {
  const { t } = useLanguage();

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {t("Detailed Scouting Events")}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {t("Complete event-by-event match record.")}
          </p>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
          {events.length} {t("Events")}
        </span>
      </div>

      {events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
          <p className="text-sm text-slate-500">
            {t("No scouting events recorded yet.")}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-3 py-3 font-semibold">{t("No.")}</th>
                <th className="px-3 py-3 font-semibold">{t("Period")}</th>
                <th className="px-3 py-3 font-semibold">{t("Time")}</th>
                <th className="px-3 py-3 font-semibold">{t("Shot Type")}</th>
                <th className="px-3 py-3 font-semibold">{t("Action")}</th>
                <th className="px-3 py-3 text-right font-semibold">
                  {t("Points")}
                </th>
              </tr>
            </thead>

            <tbody>
              {events.map((event, index) => (
                <tr
                  key={event.id ?? `${event.period}-${event.time}-${index}`}
                  className="border-b border-slate-100 last:border-0"
                >
                  <td className="px-3 py-3 text-slate-500">
                    {index + 1}
                  </td>

                  <td className="px-3 py-3 text-slate-700">
                    {event.period}
                  </td>

                  <td className="px-3 py-3 font-mono text-slate-700">
                    {formatTime(event.time)}
                  </td>

                  <td className="px-3 py-3 font-medium text-slate-800">
                    {t(event.shotType)}
                  </td>

                  <td className="px-3 py-3 text-slate-700">
                    {t(event.action)}
                  </td>

                  <td
                    className={`px-3 py-3 text-right font-bold ${
                      event.points > 0
                        ? "text-emerald-600"
                        : event.points < 0
                          ? "text-red-600"
                          : "text-slate-600"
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

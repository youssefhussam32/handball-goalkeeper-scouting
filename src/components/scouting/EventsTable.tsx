
import { Undo2 } from "lucide-react";
import type { ScoutingEvent } from "../../types/scouting";
import { useLanguage } from "../../i18n/LanguageContext";

interface EventsTableProps {
  events: ScoutingEvent[];
  onUndo: () => void;
}

export default function EventsTable({
  events,
  onUndo,
}: EventsTableProps) {
  const { t } = useLanguage();
  const sortedEvents = [...events].reverse();

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            {t("Recent Events")}
          </h2>
          <p className="text-sm text-gray-500">
            {events.length} {t("events recorded")}
          </p>
        </div>

        <button
          type="button"
          onClick={onUndo}
          disabled={!events.length}
          className="flex min-h-11 items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Undo2 size={16} />
          {t("Undo Last")}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-gray-500">
              <th className="p-3">#</th>
              <th className="p-3">{t("Half")}</th>
              <th className="p-3">{t("Time")}</th>
              <th className="p-3">{t("Event")}</th>
              <th className="p-3">{t("Action")}</th>
              <th className="p-3">{t("Points")}</th>
            </tr>
          </thead>

          <tbody>
            {sortedEvents.map((event, index) => (
              <tr
                key={event.id}
                className="border-b last:border-0 hover:bg-gray-50"
              >
                <td className="p-3 text-gray-400">
                  {events.length - index}
                </td>

                <td className="p-3">
                  <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                    {event.half === 1
                      ? t("1st Half")
                      : t("2nd Half")}
                  </span>
                </td>

                <td className="p-3 font-medium tabular-nums">
                  {String(Math.floor(event.time / 60)).padStart(2, "0")}:
                  {String(event.time % 60).padStart(2, "0")}
                </td>

                <td className="p-3">{t(event.shotType)}</td>

                <td className="p-3">{t(event.action)}</td>

                <td
                  className={`p-3 font-bold ${
                    event.points > 0
                      ? "text-green-600"
                      : event.points < 0
                        ? "text-red-600"
                        : "text-gray-500"
                  }`}
                >
                  {event.points > 0 ? "+" : ""}
                  {event.points}
                </td>
              </tr>
            ))}

            {!events.length && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-400">
                  {t("No events recorded yet.")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

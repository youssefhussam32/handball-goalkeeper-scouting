import type { Match, Goalkeeper } from "../../types/scouting";
import { useLanguage } from "../../i18n/LanguageContext";
type MatchSelectorProps = {
  side: "A" | "B";
  matches: Match[];
  matchId: string;
  setMatchId: (value: string) => void;
  goalkeeperId: string;
  setGoalkeeperId: (value: string) => void;
  goalkeepers: Goalkeeper[];
  selectedMatch: Match | undefined;
  accent: "blue" | "violet";
};

export default function MatchSelector({
  side,
  matches,
  matchId,
  setMatchId,
  goalkeeperId,
  setGoalkeeperId,
  goalkeepers,
  selectedMatch,
  accent,
}: MatchSelectorProps) {
  const { t } = useLanguage();
  const isBlue = accent === "blue";

  const matchSelectId = `match-${side.toLowerCase()}`;
  const goalkeeperSelectId = `goalkeeper-${side.toLowerCase()}`;

  return (
    <div
      className={`rounded-2xl border bg-white p-5 shadow-sm ${
        isBlue ? "border-blue-200" : "border-violet-200"
      }`}
    >
      <div className="mb-5 flex items-center gap-3">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold ${
            isBlue
              ? "bg-blue-50 text-blue-700"
              : "bg-violet-50 text-violet-700"
          }`}
        >
          {side}
        </span>

        <div>
          <h2 className="font-semibold text-slate-900">
            {t("Match")} {side}
          </h2>

          <p className="text-sm text-slate-500">
            {side === "A"
              ? t("First performance")
              : t("Second performance")}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label
            htmlFor={matchSelectId}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            {t("Match")}
          </label>

          <select
            id={matchSelectId}
            value={matchId}
            onChange={(event) => setMatchId(event.target.value)}
            className={`min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:ring-2 ${
              isBlue
                ? "focus:border-blue-500 focus:ring-blue-100"
                : "focus:border-violet-500 focus:ring-violet-100"
            }`}
          >
            {matches.map((match) => (
              <option key={match.id} value={match.id}>
                {match.matchName} - {match.matchDate}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={goalkeeperSelectId}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            {t("Goalkeeper")}
          </label>

          <select
            id={goalkeeperSelectId}
            value={goalkeeperId}
            onChange={(event) => setGoalkeeperId(event.target.value)}
            disabled={goalkeepers.length === 0}
            className={`min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
              isBlue
                ? "focus:border-blue-500 focus:ring-blue-100"
                : "focus:border-violet-500 focus:ring-violet-100"
            }`}
          >
            {goalkeepers.length === 0 ? (
              <option value="">{t("No goalkeepers available")}</option>
            ) : (
              goalkeepers.map((keeper) => (
                <option key={keeper.id} value={keeper.id}>
                  {keeper.name} (#{keeper.jerseyNumber})
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {selectedMatch && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
          <span className="min-w-0 truncate font-medium text-slate-700">
            {selectedMatch.homeTeam}
          </span>

          <span className="shrink-0 text-xs font-semibold uppercase text-slate-400">
            {t("vs")}
          </span>

          <span className="min-w-0 truncate text-right font-medium text-slate-700">
            {selectedMatch.awayTeam}
          </span>
        </div>
      )}
    </div>
  );
}
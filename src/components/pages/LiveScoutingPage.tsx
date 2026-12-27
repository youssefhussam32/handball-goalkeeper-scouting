import EventsTable from "../scouting/EventsTable";
import MatchTimer from "../scouting/MatchTimer";
import ScoutingButtons from "../scouting/ScoutingButtons";
import { useScouting } from "../scouting/ScoutingContext";
import { useLanguage } from "../../i18n/LanguageContext";

export default function LiveScoutingPage() {
  const { t } = useLanguage();

  const {
    activeMatch,
    goalkeepers,
    selectedGoalkeeper,
    setSelectedGoalkeeper,
    events,
    elapsedTime,
    currentPeriod,
    isRunning,
    totalPoints,
    startMatch,
    startNextPeriod,
    returnToPreviousPeriod,
    pauseMatch,
    resetTimer,
    recordEvent,
    undoLastEvent,
  } = useScouting();

  const canScout = Boolean(activeMatch?.id && selectedGoalkeeper?.id);
  const periodCount = activeMatch?.periodCount ?? 2;
  const periodDuration =
    (activeMatch?.periodDurationMinutes ?? 30) * 60;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="relative isolate mb-6 overflow-hidden rounded-2xl border border-blue-900/20 bg-[#102d58] px-5 py-7 text-center shadow-xl shadow-blue-950/20">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#102f67] via-[#174a91] to-[#0b1d3b]" />

        <div
          className="absolute inset-0 -z-10 bg-gradient-to-br from-[#ef4444] via-[#c51e40] to-[#80132e]"
          style={{
            clipPath: "polygon(76% 0, 100% 0, 100% 100%, 56% 100%)",
          }}
        />

        <div
          className="absolute inset-0 -z-10 bg-white/10"
          style={{
            clipPath: "polygon(72% 0, 76% 0, 56% 100%, 52% 100%)",
          }}
        />

        <div className="pointer-events-none absolute -left-12 -top-16 h-40 w-40 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-16 right-0 h-40 w-40 rounded-full bg-red-300/20 blur-3xl" />

        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-4 -top-10 h-36 w-36 rounded-full border border-white/10" />

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)",
            backgroundSize: "25px 25px",
          }}
        />

        <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-blue-300 via-white to-red-300" />

        <div className="relative">
          <h1 className="text-2xl font-black tracking-tight text-white drop-shadow-lg sm:text-3xl md:text-4xl">
            {t("Live Goalkeeper Scouting")}
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-6 text-white/80 sm:text-base">
            {t("Record goalkeeper performance during the match.")}
          </p>

          <div className="mx-auto mt-5 flex w-40 items-center gap-1.5">
            <div className="h-[3px] flex-1 rounded-full bg-blue-300" />
            <div className="h-2.5 w-2.5 rotate-45 border border-white bg-white" />
            <div className="h-[3px] w-8 rounded-full bg-white/70" />
            <div className="h-2.5 w-2.5 rotate-45 border border-white bg-white" />
            <div className="h-[3px] flex-1 rounded-full bg-red-300" />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-400 via-white to-red-500" />
      </header>

      {/* Active Match */}
      <section className="rounded-xl border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">{t("Active Match")}</p>

        <h2 className="mt-1 text-xl font-bold text-gray-900">
          {activeMatch?.matchName ?? t("No match selected")}
        </h2>

        {activeMatch && (
          <p className="mt-1 text-sm text-gray-500">
            {activeMatch.homeTeam} vs {activeMatch.awayTeam}
          </p>
        )}
      </section>

      {/* Goalkeeper Selection */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <label
          htmlFor="goalkeeper"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          {t("Select Goalkeeper")}
        </label>

        <select
          id="goalkeeper"
          value={selectedGoalkeeper?.id?.toString() ?? ""}
          onChange={(event) => {
            const goalkeeper = goalkeepers.find(
              (item) => item.id === Number(event.target.value)
            );

            setSelectedGoalkeeper(goalkeeper ?? null);
          }}
          disabled={goalkeepers.length === 0}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          {goalkeepers.length === 0 ? (
            <option value="">{t("No goalkeepers registered")}</option>
          ) : (
            goalkeepers.map((goalkeeper) => (
              <option key={goalkeeper.id} value={goalkeeper.id}>
                #{goalkeeper.jerseyNumber} - {goalkeeper.name}
              </option>
            ))
          )}
        </select>

        {selectedGoalkeeper && (
          <p className="mt-3 text-sm text-blue-700">
            {t("Currently scouting:")}{" "}
            <strong>{selectedGoalkeeper.name}</strong>
            {" "} (#{selectedGoalkeeper.jerseyNumber})
          </p>
        )}
      </section>

      {/* Scouting Warning */}
      {!canScout && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {t(
            "Create a match and register at least one goalkeeper in Match Info before starting live scouting."
          )}
        </div>
      )}

      {/* Timer and Points */}
      <section className="grid gap-4 md:grid-cols-2">
        <MatchTimer
          elapsedTime={elapsedTime}
          isRunning={isRunning}
          onStart={startMatch}
          onPause={pauseMatch}
          onReset={resetTimer}
        />

        <div className="flex flex-col justify-center rounded-xl border bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            {t("Goalkeeper Total Points")}
          </p>

          <h2
            className={`mt-2 text-5xl font-bold tabular-nums ${totalPoints > 0
                ? "text-green-600"
                : totalPoints < 0
                  ? "text-red-600"
                  : "text-gray-900"
              }`}
          >
            {totalPoints > 0 ? "+" : ""}
            {totalPoints}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {events.length} {t("events recorded")}
          </p>
        </div>
      </section>

      {/* Period Selection */}
      <section className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">{t("Current Period")}</p>

            <h2 className="text-xl font-bold text-gray-900">
              {t("Period")} {currentPeriod} / {periodCount} (
              {periodDuration / 60} {t("Minutes")})
            </h2>

            {elapsedTime >= periodDuration && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-xs font-bold uppercase tracking-wide text-green-700">
                  {t("Period Completed")}
                </span>
              </div>
            )}

            {elapsedTime < periodDuration && (
              <p className="mt-1 text-sm text-blue-600">
                {t("Period in progress")}
              </p>
            )}
          </div>

          {currentPeriod < periodCount && (
            <button
              type="button"
              onClick={startNextPeriod}
              disabled={isRunning || !canScout}
              className="min-h-11 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t("Start Next Period")}
            </button>
          )}

          {currentPeriod > 1 && (
            <button
              type="button"
              onClick={returnToPreviousPeriod}
              className="min-h-11 rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              {t("Back to Previous Period")}
            </button>
          )}
        </div>
      </section>
      {/* Scouting Buttons */}
      <section>
        <div className="mb-3">
          <h2 className="text-xl font-bold text-gray-900">
            {t("Record Event")}
          </h2>

          <p className="text-sm text-gray-500">
            {t(
              "Select the action. Points and time are recorded automatically."
            )}
          </p>
        </div>

        {canScout ? (
          <ScoutingButtons onRecord={recordEvent} />
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
            {t(
              "Scouting buttons will be available after selecting a goalkeeper."
            )}
          </p>
        )}
      </section>

      {/* Events History */}
      <EventsTable events={events} onUndo={undoLastEvent} />
    </div>
  );
}
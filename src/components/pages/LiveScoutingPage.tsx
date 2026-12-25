
import EventsTable from "../scouting/EventsTable";
import MatchTimer from "../scouting/MatchTimer";
import ScoutingButtons from "../scouting/ScoutingButtons";
import { useScouting } from "../scouting/ScoutingContext";

export default function LiveScoutingPage() {
  const {
    activeMatch,
    goalkeepers,
    selectedGoalkeeper,
    setSelectedGoalkeeper,
    events,
    elapsedTime,
    currentHalf,
    isRunning,
    totalPoints,
    startMatch,
    startSecondHalf,
    pauseMatch,
    resetTimer,
    recordEvent,
    undoLastEvent,
  } = useScouting();

  const canScout = Boolean(activeMatch?.id && selectedGoalkeeper?.id);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          Handball Scouting ERP
        </p>

        <h1 className="mt-1 text-3xl font-bold text-gray-900">
          Live Goalkeeper Scouting
        </h1>

        <p className="mt-1 text-gray-500">
          Record goalkeeper performance during the match.
        </p>
      </header>

      {/* Active Match */}
      <section className="rounded-xl border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Active Match</p>
        <h2 className="mt-1 text-xl font-bold text-gray-900">
          {activeMatch?.matchName ?? "No match selected"}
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
          Select Goalkeeper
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
            <option value="">No goalkeepers registered</option>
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
            Currently scouting:{" "}
            <strong>{selectedGoalkeeper.name}</strong>
            {" "} (#{selectedGoalkeeper.jerseyNumber})
          </p>
        )}
      </section>

      {!canScout && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Create a match and register at least one goalkeeper in Match Info
          before starting live scouting.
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
          <p className="text-sm text-gray-500">Goalkeeper Total Points</p>

          <h2
            className={`mt-2 text-5xl font-bold tabular-nums ${
              totalPoints > 0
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
            {events.length} events recorded
          </p>
        </div>
      </section>

      {/* Half Selection */}
      <section className="rounded-xl border bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">Current Half</p>
            <h2 className="text-xl font-bold text-gray-900">
              {currentHalf === 1 ? "First Half" : "Second Half"}
            </h2>
          </div>

          {currentHalf === 1 && (
            <button
              type="button"
              onClick={startSecondHalf}
              disabled={isRunning || !canScout}
              className="min-h-11 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start Second Half
            </button>
          )}
        </div>
      </section>

      {/* Scouting Buttons */}
      <section>
        <div className="mb-3">
          <h2 className="text-xl font-bold text-gray-900">
            Record Event
          </h2>

          <p className="text-sm text-gray-500">
            Select the action. Points and time are recorded automatically.
          </p>
        </div>

        {canScout ? (
          <ScoutingButtons onRecord={recordEvent} />
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
            Scouting buttons will be available after selecting a goalkeeper.
          </p>
        )}
      </section>

      {/* Events History */}
      <EventsTable events={events} onUndo={undoLastEvent} />
    </div>
  );
}

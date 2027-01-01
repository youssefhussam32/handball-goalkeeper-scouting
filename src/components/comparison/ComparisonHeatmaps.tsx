
import { useMemo, useState } from "react";
import type { ScoutingEvent, ShotType } from "../../types/scouting";

type ComparisonHeatmapsProps = {
  eventsA: ScoutingEvent[];
  eventsB: ScoutingEvent[];
  matchALabel: string;
  matchBLabel: string;
};

type ResultFilter = "All" | "Save" | "Goal";
type LocationType = "shotOrigin" | "goalTarget";

const shotTypes: Array<"All" | ShotType> = [
  "All",
  "9m",
  "7m",
  "6m",
  "Wing",
];

const resultFilters: ResultFilter[] = ["All", "Save", "Goal"];

const isValidLocation = (
  location: { x: number; y: number } | undefined
): location is { x: number; y: number } => {
  return (
    location !== undefined &&
    Number.isFinite(location.x) &&
    Number.isFinite(location.y) &&
    location.x >= 0 &&
    location.x <= 1 &&
    location.y >= 0 &&
    location.y <= 1
  );
};

const getFilteredEvents = (
  events: ScoutingEvent[],
  selectedShotType: "All" | ShotType,
  selectedResult: ResultFilter
) => {
  return events.filter((event) => {
    const isKeeperShot = event.action === "Save" || event.action === "Goal";

    const matchesShotType =
      selectedShotType === "All" ||
      event.shotType === selectedShotType;

    const matchesResult =
      selectedResult === "All" ||
      event.action === selectedResult;

    return isKeeperShot && matchesShotType && matchesResult;
  });
};

const getHeatmapCounts = (
  events: ScoutingEvent[],
  locationType: LocationType,
  columns: number,
  rows: number
) => {
  const counts = Array.from(
    { length: columns * rows },
    () => 0
  );

  let recordedCount = 0;

  events.forEach((event) => {
    const location = event[locationType];

    if (!isValidLocation(location)) return;

    const column = Math.min(
      columns - 1,
      Math.floor(location.x * columns)
    );

    const row = Math.min(
      rows - 1,
      Math.floor(location.y * rows)
    );

    counts[row * columns + column] += 1;
    recordedCount += 1;
  });

  return { counts, recordedCount };
};

const getCellColor = (count: number, maximum: number) => {
  if (count === 0) return "bg-slate-800/70";

  const intensity = count / Math.max(maximum, 1);

  if (intensity >= 0.75) return "bg-red-500";
  if (intensity >= 0.5) return "bg-orange-500";
  if (intensity >= 0.25) return "bg-amber-400";
  return "bg-yellow-300";
};

const getMostFrequentCell = (
  counts: number[],
  columns: number
) => {
  const maximum = Math.max(...counts, 0);

  if (maximum === 0) return null;

  const index = counts.indexOf(maximum);
  const row = Math.floor(index / columns);
  const column = index % columns;

  return {
    count: maximum,
    row: row + 1,
    column: column + 1,
  };
};

function HeatmapGrid({
  counts,
  columns,
  rows,
  label,
}: {
  counts: number[];
  columns: number;
  rows: number;
  label: string;
}) {
  const maximum = Math.max(...counts, 0);

  return (
    <div>
      <div
        className="grid gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        }}
        role="img"
        aria-label={label}
      >
        {counts.map((count, index) => (
          <div
            key={index}
            title={`Row ${Math.floor(index / columns) + 1}, Column ${(index % columns) + 1}: ${count}`}
            className={`flex aspect-square items-center justify-center rounded-md text-sm font-bold text-slate-950 transition-colors ${getCellColor(
              count,
              maximum
            )}`}
          >
            {count > 0 ? count : ""}
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>Left</span>
        <span>{columns} columns × {rows} rows</span>
        <span>Right</span>
      </div>
    </div>
  );
}

function HeatmapPanel({
  title,
  events,
  locationType,
  columns,
  rows,
}: {
  title: string;
  events: ScoutingEvent[];
  locationType: LocationType;
  columns: number;
  rows: number;
}) {
  const { counts, recordedCount } = useMemo(
    () => getHeatmapCounts(events, locationType, columns, rows),
    [events, locationType, columns, rows]
  );

  const mostFrequent = getMostFrequentCell(counts, columns);
  const coverage =
    events.length > 0
      ? Math.round((recordedCount / events.length) * 100)
      : 0;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h4 className="font-semibold text-white">{title}</h4>
          <p className="mt-1 text-xs text-slate-400">
            {recordedCount} of {events.length} shots recorded
          </p>
        </div>

        <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-sm font-semibold text-white">
          {coverage}%
        </span>
      </div>

      <HeatmapGrid
        counts={counts}
        columns={columns}
        rows={rows}
        label={title}
      />

      <div className="mt-4 border-t border-slate-700 pt-3">
        <p className="text-xs text-slate-400">Most concentrated area</p>

        {mostFrequent ? (
          <p className="mt-1 text-sm font-semibold text-white">
            Row {mostFrequent.row}, Column {mostFrequent.column}
            <span className="ml-2 text-amber-400">
              ({mostFrequent.count} shots)
            </span>
          </p>
        ) : (
          <p className="mt-1 text-sm text-slate-500">
            No location data available
          </p>
        )}
      </div>
    </div>
  );
}

function HeatmapSection({
  title,
  description,
  eventsA,
  eventsB,
  matchALabel,
  matchBLabel,
  locationType,
  columns,
  rows,
}: {
  title: string;
  description: string;
  eventsA: ScoutingEvent[];
  eventsB: ScoutingEvent[];
  matchALabel: string;
  matchBLabel: string;
  locationType: LocationType;
  columns: number;
  rows: number;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <HeatmapPanel
          title={`Match A · ${matchALabel}`}
          events={eventsA}
          locationType={locationType}
          columns={columns}
          rows={rows}
        />

        <HeatmapPanel
          title={`Match B · ${matchBLabel}`}
          events={eventsB}
          locationType={locationType}
          columns={columns}
          rows={rows}
        />
      </div>
    </section>
  );
}

function ComparisonInsight({
  title,
  events,
  locationType,
  columns,
}: {
  title: string;
  events: ScoutingEvent[];
  locationType: LocationType;
  columns: number;
}) {
  const { counts, recordedCount } = getHeatmapCounts(
    events,
    locationType,
    columns,
    locationType === "shotOrigin" ? 5 : 3
  );

  const mostFrequent = getMostFrequentCell(counts, columns);

  return (
    <div className="rounded-lg bg-slate-800/70 p-3">
      <p className="text-xs text-slate-400">{title}</p>

      {mostFrequent ? (
        <p className="mt-1 text-sm font-semibold text-white">
          Row {mostFrequent.row}, Column {mostFrequent.column}
          <span className="ml-1 text-amber-400">
            ({mostFrequent.count})
          </span>
        </p>
      ) : (
        <p className="mt-1 text-sm text-slate-500">
          No location data
        </p>
      )}

      <p className="mt-1 text-xs text-slate-500">
        {recordedCount} locations recorded
      </p>
    </div>
  );
}

export default function ComparisonHeatmaps({
  eventsA,
  eventsB,
  matchALabel,
  matchBLabel,
}: ComparisonHeatmapsProps) {
  const [selectedShotType, setSelectedShotType] =
    useState<"All" | ShotType>("All");

  const [selectedResult, setSelectedResult] =
    useState<ResultFilter>("All");

  const filteredEventsA = useMemo(
    () => getFilteredEvents(eventsA, selectedShotType, selectedResult),
    [eventsA, selectedShotType, selectedResult]
  );

  const filteredEventsB = useMemo(
    () => getFilteredEvents(eventsB, selectedShotType, selectedResult),
    [eventsB, selectedShotType, selectedResult]
  );

  const totalFilteredShots =
    filteredEventsA.length + filteredEventsB.length;

  return (
    <section className="space-y-6 rounded-2xl border border-slate-700 bg-slate-950/60 p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-bold text-white">
          Advanced Heatmap Analytics
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Compare shot origins and target zones between both matches.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-300">
            Shot Type
          </p>

          <div className="flex flex-wrap gap-2">
            {shotTypes.map((shotType) => (
              <button
                key={shotType}
                type="button"
                onClick={() => setSelectedShotType(shotType)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  selectedShotType === shotType
                    ? "bg-blue-600 text-white"
                    : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {shotType}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-slate-300">
            Shot Result
          </p>

          <div className="flex flex-wrap gap-2">
            {resultFilters.map((result) => (
              <button
                key={result}
                type="button"
                onClick={() => setSelectedResult(result)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  selectedResult === result
                    ? "bg-blue-600 text-white"
                    : "border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {result}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3">
        <p className="text-sm text-slate-300">
          Showing{" "}
          <span className="font-bold text-white">{totalFilteredShots}</span>{" "}
          eligible shots across both matches
        </p>

        <button
          type="button"
          onClick={() => {
            setSelectedShotType("All");
            setSelectedResult("All");
          }}
          className="text-sm font-medium text-blue-400 hover:text-blue-300"
        >
          Reset filters
        </button>
      </div>

      {/* Shot origin heatmaps */}
      <HeatmapSection
        title="Shot Origin Heatmap"
        description="Where the shots were taken from. Each cell represents a court area."
        eventsA={filteredEventsA}
        eventsB={filteredEventsB}
        matchALabel={matchALabel}
        matchBLabel={matchBLabel}
        locationType="shotOrigin"
        columns={5}
        rows={5}
      />

      <div className="border-t border-slate-700" />

      {/* Goal target heatmaps */}
      <HeatmapSection
        title="Goal Target Heatmap"
        description="Which areas of the goal were targeted by the shooters."
        eventsA={filteredEventsA}
        eventsB={filteredEventsB}
        matchALabel={matchALabel}
        matchBLabel={matchBLabel}
        locationType="goalTarget"
        columns={3}
        rows={3}
      />

      <div className="border-t border-slate-700" />

      {/* Insights */}
      <section className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-white">
            Comparison Insights
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Most frequently recorded areas after applying your filters.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h4 className="font-semibold text-white">
              Match A · {matchALabel}
            </h4>

            <ComparisonInsight
              title="Most frequent shot origin"
              events={filteredEventsA}
              locationType="shotOrigin"
              columns={5}
            />

            <ComparisonInsight
              title="Most targeted goal zone"
              events={filteredEventsA}
              locationType="goalTarget"
              columns={3}
            />
          </div>

          <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h4 className="font-semibold text-white">
              Match B · {matchBLabel}
            </h4>

            <ComparisonInsight
              title="Most frequent shot origin"
              events={filteredEventsB}
              locationType="shotOrigin"
              columns={5}
            />

            <ComparisonInsight
              title="Most targeted goal zone"
              events={filteredEventsB}
              locationType="goalTarget"
              columns={3}
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-4 border-t border-slate-700 pt-4 text-xs text-slate-400">
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-yellow-300" />
          Low frequency
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-amber-400" />
          Medium frequency
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-orange-500" />
          High frequency
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm bg-red-500" />
          Highest frequency
        </span>
      </div>
    </section>
  );
}


import { useMemo, useState } from "react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import InfoCard from "../ui/InfoCard";
import PageHeader from "../ui/PageHeader";
import { useScouting } from "../scouting/ScoutingContext";
import { useLanguage } from "../../i18n/LanguageContext";

import type { ShotType } from "../../types/scouting";

const shotTypes = ["9m", "7m", "6m", "Wing"] as const;

type ShotTypeFilter = "All" | (typeof shotTypes)[number];

const COURT_COLUMNS = 5;
const COURT_ROWS = 5;

const goalZoneNames = [
  "Top Left",
  "Top Center",
  "Top Right",
  "Middle Left",
  "Middle Center",
  "Middle Right",
  "Bottom Left",
  "Bottom Center",
  "Bottom Right",
];

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export default function ShotTypeAnalysisPage() {
  const { t } = useLanguage();

  const {
    activeMatch,
    selectedGoalkeeper,
    events,
  } = useScouting();

  const [selectedShotType, setSelectedShotType] =
    useState<ShotTypeFilter>("All");

  // --------------------------------------------------
  // DEFENSIVE SHOT STATISTICS
  // --------------------------------------------------

  const shotStatistics = shotTypes.map((type) => {
    const typeEvents = events.filter(
      (event) => event.shotType === type
    );

    const saves = typeEvents.filter(
      (event) => event.action === "Save"
    ).length;

    const goals = typeEvents.filter(
      (event) => event.action === "Goal"
    ).length;

    const attempts = saves + goals;

    return {
      type,
      attempts,
      saves,
      goals,
      savePercentage:
        attempts > 0 ? (saves / attempts) * 100 : 0,
    };
  });

  const totalAttempts = shotStatistics.reduce(
    (total, item) => total + item.attempts,
    0
  );

  const totalSaves = shotStatistics.reduce(
    (total, item) => total + item.saves,
    0
  );

  const totalGoals = shotStatistics.reduce(
    (total, item) => total + item.goals,
    0
  );

  const overallSavePercentage =
    totalAttempts > 0
      ? ((totalSaves / totalAttempts) * 100).toFixed(1)
      : "0.0";

  // --------------------------------------------------
  // SHOT MAP FILTERING
  // --------------------------------------------------

  const filteredShotEvents = useMemo(() => {
    return events.filter((event) => {
      const isNormalShot = shotTypes.some(
        (type) => type === event.shotType
      );

      if (!isNormalShot) {
        return false;
      }

      if (selectedShotType === "All") {
        return true;
      }

      return event.shotType === selectedShotType;
    });
  }, [events, selectedShotType]);

  // Events with recorded court coordinates.
  const courtEvents = filteredShotEvents.filter(
    (event) => event.shotOrigin != null
  );

  // Events with recorded goal coordinates.
  const goalEvents = filteredShotEvents.filter(
    (event) => event.goalTarget != null
  );

  // --------------------------------------------------
  // COURT HEATMAP
  // --------------------------------------------------

  const courtHeatmap = useMemo(() => {
    const cells = Array<number>(
      COURT_COLUMNS * COURT_ROWS
    ).fill(0);

    courtEvents.forEach((event) => {
      const origin = event.shotOrigin;

      if (!origin) return;

      const column = clamp(
        Math.floor(origin.x * COURT_COLUMNS),
        0,
        COURT_COLUMNS - 1
      );

      const row = clamp(
        Math.floor(origin.y * COURT_ROWS),
        0,
        COURT_ROWS - 1
      );

      cells[row * COURT_COLUMNS + column] += 1;
    });

    return cells;
  }, [courtEvents]);

  const maximumCourtCell = Math.max(
    ...courtHeatmap,
    0
  );

  // --------------------------------------------------
  // GOAL HEATMAP
  // --------------------------------------------------

  const goalZoneCounts = useMemo(() => {
    const zones = Array<number>(9).fill(0);

    goalEvents.forEach((event) => {
      const target = event.goalTarget;

      if (!target) return;

      const column = clamp(
        Math.floor(target.x * 3),
        0,
        2
      );

      const row = clamp(
        Math.floor(target.y * 3),
        0,
        2
      );

      zones[row * 3 + column] += 1;
    });

    return zones;
  }, [goalEvents]);

  const maximumGoalZone = Math.max(
    ...goalZoneCounts,
    0
  );

  const totalGoalTargets = goalZoneCounts.reduce(
    (total, count) => total + count,
    0
  );

  const mostTargetedZoneIndex =
    totalGoalTargets > 0
      ? goalZoneCounts.indexOf(maximumGoalZone)
      : -1;

  const leastTargetedZoneIndex =
    totalGoalTargets > 0
      ? goalZoneCounts.indexOf(
          Math.min(...goalZoneCounts)
        )
      : -1;

  // --------------------------------------------------
  // SAVE VS GOAL BY FILTER
  // --------------------------------------------------

  const filteredSaves = filteredShotEvents.filter(
    (event) => event.action === "Save"
  ).length;

  const filteredGoals = filteredShotEvents.filter(
    (event) => event.action === "Goal"
  ).length;

  const filteredAttempts =
    filteredSaves + filteredGoals;

  const filteredSavePercentage =
    filteredAttempts > 0
      ? (
          (filteredSaves / filteredAttempts) *
          100
        ).toFixed(1)
      : "0.0";

  // --------------------------------------------------
  // GOALKEEPER SHOT STATISTICS
  // --------------------------------------------------

  const goalkeeperShotEvents = events.filter(
    (event) => event.shotType === "Goalkeeper Shot"
  );

  const goalkeeperScores = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Scores"
  ).length;

  const goalkeeperMisses = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Misses"
  ).length;

  const goalkeeperShotAttempts =
    goalkeeperScores + goalkeeperMisses;

  const goalkeeperShotSuccessRate =
    goalkeeperShotAttempts > 0
      ? (
          (goalkeeperScores / goalkeeperShotAttempts) *
          100
        ).toFixed(1)
      : "0.0";

  const goalkeeperShotPoints = goalkeeperShotEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  // --------------------------------------------------
  // FASTBREAK PASS STATISTICS
  // --------------------------------------------------

  const fastbreakEvents = events.filter(
    (event) => event.shotType === "Fastbreak Pass"
  );

  const playerScores = fastbreakEvents.filter(
    (event) => event.action === "Player Scores"
  ).length;

  const playerDoesntScore = fastbreakEvents.filter(
    (event) => event.action === "Player Doesn't Score"
  ).length;

  const missPasses = fastbreakEvents.filter(
    (event) => event.action === "Miss Pass"
  ).length;

  const totalFastbreakPasses = fastbreakEvents.length;

  const unsuccessfulOutcomes =
    playerDoesntScore + missPasses;

  const fastbreakSuccessRate =
    totalFastbreakPasses > 0
      ? (
          (playerScores / totalFastbreakPasses) *
          100
        ).toFixed(1)
      : "0.0";

  const fastbreakPoints = fastbreakEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  // --------------------------------------------------
  // PERFORMANCE INSIGHTS
  // --------------------------------------------------

  const sortedShotStatistics = [...shotStatistics]
    .filter((item) => item.attempts > 0)
    .sort(
      (a, b) => b.savePercentage - a.savePercentage
    );

  const strongestShotType =
    sortedShotStatistics.length > 0
      ? sortedShotStatistics[0]
      : null;

  const weakestShotType =
    sortedShotStatistics.length > 0
      ? sortedShotStatistics[
          sortedShotStatistics.length - 1
        ]
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shot Type Analysis"
        description="Detailed goalkeeper performance analysis by shot type."
      />

      {/* ACTIVE MATCH */}

      <section className="rounded-xl border bg-white p-4">
        <p className="text-sm text-gray-500">
          {t("Active Match")}
        </p>

        <h2 className="mt-1 text-lg font-bold text-gray-900">
          {activeMatch?.matchName ?? t("No match selected")}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {t("Goalkeeper")}:{" "}
          <strong>
            {selectedGoalkeeper
              ? `${selectedGoalkeeper.name} (#${selectedGoalkeeper.jerseyNumber})`
              : t("None selected")}
          </strong>
        </p>
      </section>

      {/* DEFENSIVE STATISTICS */}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard
          label="Total Shots Faced"
          value={String(totalAttempts)}
        />

        <InfoCard
          label="Total Saves"
          value={String(totalSaves)}
        />

        <InfoCard
          label="Goals Conceded"
          value={String(totalGoals)}
        />

        <InfoCard
          label="Save Percentage"
          value={`${overallSavePercentage}%`}
        />
      </section>

      {/* SHOT MAP ANALYTICS */}

      <section className="space-y-5 rounded-xl border bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Shot Map Analytics
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Visual analysis of opponent shot locations and goal targets.
          </p>
        </div>

        {/* SHOT TYPE FILTER */}

        <div>
          <p className="mb-3 text-sm font-semibold text-gray-700">
            Filter by shot type
          </p>

          <div className="flex flex-wrap gap-2">
            {(["All", ...shotTypes] as ShotTypeFilter[]).map(
              (type) => {
                const active = selectedShotType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedShotType(type)}
                    className={`rounded-lg border px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {type === "All" ? t("All") : t(type)}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* MAP SUMMARY */}

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">
              Shots with court locations
            </p>

            <p className="mt-1 text-2xl font-bold text-gray-900">
              {courtEvents.length}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">
              Shots with goal locations
            </p>

            <p className="mt-1 text-2xl font-bold text-gray-900">
              {goalEvents.length}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">
              Filtered save percentage
            </p>

            <p className="mt-1 text-2xl font-bold text-green-600">
              {filteredSavePercentage}%
            </p>
          </div>
        </div>

        {/* COURT HEATMAP */}

        <div className="rounded-xl border p-4">
          <div className="mb-4">
            <h3 className="font-bold text-gray-900">
              Court Heatmap
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Shows where opponents took their shots.
              Darker areas indicate more shots.
            </p>
          </div>

          {courtEvents.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-lg bg-gray-50 p-6 text-center">
              <div>
                <p className="font-semibold text-gray-700">
                  No court location data
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Record shots using Detailed Mode to display the court heatmap.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mx-auto max-w-3xl overflow-hidden rounded-lg border-2 border-gray-700 bg-emerald-50">
                <svg
                  viewBox="0 0 100 60"
                  className="block h-auto w-full"
                  role="img"
                  aria-label="Court shot location heatmap"
                >
                  {/* COURT BACKGROUND */}

                  <rect
                    x="0"
                    y="0"
                    width="100"
                    height="60"
                    fill="#d1fae5"
                  />

                  {/* HEATMAP CELLS */}

                  {courtHeatmap.map((count, index) => {
                    const column = index % COURT_COLUMNS;
                    const row = Math.floor(
                      index / COURT_COLUMNS
                    );

                    const intensity =
                      maximumCourtCell > 0
                        ? count / maximumCourtCell
                        : 0;

                    return (
                      <g key={index}>
                        <rect
                          x={column * 20}
                          y={row * 12}
                          width="20"
                          height="12"
                          fill="#ef4444"
                          opacity={intensity * 0.75}
                        />

                        {count > 0 && (
                          <text
                            x={column * 20 + 10}
                            y={row * 12 + 7.5}
                            textAnchor="middle"
                            fontSize="4"
                            fontWeight="bold"
                            fill="#111827"
                          >
                            {count}
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* COURT OUTLINE */}

                  <rect
                    x="1"
                    y="1"
                    width="98"
                    height="58"
                    fill="none"
                    stroke="#374151"
                    strokeWidth="0.6"
                  />

                  {/* CENTER LINE */}

                  <line
                    x1="50"
                    y1="1"
                    x2="50"
                    y2="59"
                    stroke="#374151"
                    strokeWidth="0.5"
                  />

                  {/* CENTER CIRCLE */}

                  <circle
                    cx="50"
                    cy="30"
                    r="6"
                    fill="none"
                    stroke="#374151"
                    strokeWidth="0.5"
                  />

                  {/* GOAL AREA GUIDES */}

                  <path
                    d="M 30 1 A 20 20 0 0 0 30 59"
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="0.5"
                    strokeDasharray="1.5 1.5"
                  />

                  <path
                    d="M 70 1 A 20 20 0 0 1 70 59"
                    fill="none"
                    stroke="#64748b"
                    strokeWidth="0.5"
                    strokeDasharray="1.5 1.5"
                  />

                  {/* GOALS */}

                  <rect
                    x="0"
                    y="24"
                    width="2"
                    height="12"
                    fill="#1f2937"
                  />

                  <rect
                    x="98"
                    y="24"
                    width="2"
                    height="12"
                    fill="#1f2937"
                  />
                </svg>
              </div>

              <div className="mt-4 flex items-center justify-center gap-3 text-xs text-gray-500">
                <span>Less activity</span>

                <div className="flex gap-1">
                  {[0.1, 0.3, 0.5, 0.75, 1].map(
                    (opacity) => (
                      <div
                        key={opacity}
                        className="h-4 w-7 rounded-sm bg-red-500"
                        style={{ opacity }}
                      />
                    )
                  )}
                </div>

                <span>More activity</span>
              </div>

              <p className="mt-3 text-center text-xs text-gray-500">
                Numbers inside the cells show the number of recorded shots.
              </p>
            </>
          )}
        </div>

        {/* GOAL HEATMAP */}

        <div className="rounded-xl border p-4">
          <div className="mb-4">
            <h3 className="font-bold text-gray-900">
              Goal Heatmap
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Shows which areas of the goal opponents targeted.
            </p>
          </div>

          {goalEvents.length === 0 ? (
            <div className="flex min-h-48 items-center justify-center rounded-lg bg-gray-50 p-6 text-center">
              <div>
                <p className="font-semibold text-gray-700">
                  No goal location data
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Record the goal target using Detailed Mode to display this map.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mx-auto max-w-md">
                <div className="mb-2 rounded-t-lg bg-gray-800 py-2 text-center text-sm font-bold text-white">
                  GOAL
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {goalZoneCounts.map((count, index) => {
                    const intensity =
                      maximumGoalZone > 0
                        ? count / maximumGoalZone
                        : 0;

                    const percentage =
                      totalGoalTargets > 0
                        ? (
                            (count / totalGoalTargets) *
                            100
                          ).toFixed(0)
                        : "0";

                    return (
                      <div
                        key={index}
                        className="flex aspect-square flex-col items-center justify-center rounded-md border border-red-200 p-2 text-center"
                        style={{
                          backgroundColor:
                            count > 0
                              ? `rgba(239, 68, 68, ${
                                  0.12 + intensity * 0.72
                                })`
                              : "#f9fafb",
                        }}
                      >
                        <span className="text-2xl font-bold text-gray-900">
                          {count}
                        </span>

                        <span className="mt-1 text-xs text-gray-600">
                          {goalZoneNames[index]}
                        </span>

                        <span className="mt-1 text-xs font-semibold text-gray-700">
                          {percentage}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-red-50 p-4">
                  <p className="text-sm text-gray-500">
                    Most targeted zone
                  </p>

                  <p className="mt-1 font-bold text-red-700">
                    {mostTargetedZoneIndex >= 0
                      ? goalZoneNames[mostTargetedZoneIndex]
                      : "N/A"}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {maximumGoalZone} shots
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-sm text-gray-500">
                    Least targeted zone
                  </p>

                  <p className="mt-1 font-bold text-gray-900">
                    {leastTargetedZoneIndex >= 0
                      ? goalZoneNames[leastTargetedZoneIndex]
                      : "N/A"}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {leastTargetedZoneIndex >= 0
                      ? goalZoneCounts[leastTargetedZoneIndex]
                      : 0}{" "}
                    shots
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* SAVE VS GOAL FILTERED ANALYSIS */}

        <div className="rounded-xl border p-4">
          <h3 className="font-bold text-gray-900">
            Save vs Goal Analysis
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Results for the selected shot type filter.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-green-50 p-4">
              <p className="text-sm text-gray-600">
                Saves
              </p>

              <p className="mt-1 text-2xl font-bold text-green-700">
                {filteredSaves}
              </p>
            </div>

            <div className="rounded-lg bg-red-50 p-4">
              <p className="text-sm text-gray-600">
                Goals conceded
              </p>

              <p className="mt-1 text-2xl font-bold text-red-700">
                {filteredGoals}
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-gray-600">
                Total attempts
              </p>

              <p className="mt-1 text-2xl font-bold text-blue-700">
                {filteredAttempts}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-semibold text-gray-700">
                Save percentage
              </span>

              <span className="font-bold text-green-700">
                {filteredSavePercentage}%
              </span>
            </div>

            <div className="flex h-4 overflow-hidden rounded-full bg-red-100">
              <div
                className="h-full bg-green-500 transition-all"
                style={{
                  width: `${filteredSavePercentage}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* PERFORMANCE INSIGHTS */}

        <div className="rounded-xl border p-4">
          <h3 className="font-bold text-gray-900">
            Performance Insights
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Automatic analysis of the goalkeeper's shot performance.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <p className="text-sm font-medium text-green-700">
                Strongest shot type
              </p>

              {strongestShotType ? (
                <>
                  <p className="mt-2 text-xl font-bold text-gray-900">
                    {strongestShotType.type}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {strongestShotType.savePercentage.toFixed(1)}% save rate
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {strongestShotType.saves} saves from{" "}
                    {strongestShotType.attempts} attempts
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-gray-500">
                  No shot data available.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-medium text-red-700">
                Weakest shot type
              </p>

              {weakestShotType ? (
                <>
                  <p className="mt-2 text-xl font-bold text-gray-900">
                    {weakestShotType.type}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {weakestShotType.savePercentage.toFixed(1)}% save rate
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {weakestShotType.saves} saves from{" "}
                    {weakestShotType.attempts} attempts
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-gray-500">
                  No shot data available.
                </p>
              )}
            </div>
          </div>

          <div className="mt-3 rounded-lg bg-gray-50 p-4">
            <p className="text-sm font-semibold text-gray-700">
              Goal targeting observation
            </p>

            {totalGoalTargets > 0 ? (
              <p className="mt-1 text-sm text-gray-600">
                Opponents targeted the{" "}
                <strong>
                  {goalZoneNames[mostTargetedZoneIndex]}
                </strong>{" "}
                zone most frequently, with{" "}
                <strong>{maximumGoalZone}</strong> shots.
              </p>
            ) : (
              <p className="mt-1 text-sm text-gray-500">
                No goal target coordinates are available yet.
              </p>
            )}
          </div>
        </div>

        {/* LOCATION DATA NOTE */}

        <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-900">
            About the shot maps
          </p>

          <p className="mt-1 text-sm text-blue-800">
            Only events recorded with location coordinates appear on the maps.
            Events recorded in Quick Mode and older events without coordinates
            are still included in the regular statistics and save percentages.
          </p>
        </div>
      </section>

      {/* SAVE PERCENTAGE BY SHOT TYPE */}

      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-bold text-gray-900">
          {t("Save Percentage by Shot Type")}
        </h2>

        <div className="space-y-5">
          {shotStatistics.map((item) => (
            <div key={item.type} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-gray-800">
                  {t(item.type)}
                </span>

                <span className="font-bold text-gray-900">
                  {item.savePercentage.toFixed(1)}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-green-500 transition-all"
                  style={{
                    width: `${item.savePercentage}%`,
                  }}
                />
              </div>

              <p className="text-xs text-gray-500">
                {item.saves} {t("saves")} / {item.attempts}{" "}
                {t("attempts")}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SAVES VS GOALS CHART */}

      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-bold text-gray-900">
          {t("Saves vs Goals")}
        </h2>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={shotStatistics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />

              <Bar
                dataKey="saves"
                name={t("Saves")}
                fill="#16a34a"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="goals"
                name={t("Goals")}
                fill="#dc2626"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* GOALKEEPER SHOT BREAKDOWN */}

      <section className="space-y-4 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">
          {t("Goalkeeper Shot Breakdown")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <InfoCard
            label="Total Shots"
            value={String(goalkeeperShotAttempts)}
          />

          <InfoCard
            label="Goals Scored"
            value={String(goalkeeperScores)}
          />

          <InfoCard
            label="Shots Missed"
            value={String(goalkeeperMisses)}
          />

          <InfoCard
            label="Success Rate"
            value={`${goalkeeperShotSuccessRate}%`}
          />
        </div>

        <InfoCard
          label="Goalkeeper Shot Points"
          value={String(goalkeeperShotPoints)}
        />

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[
                {
                  result: t("Goalkeeper Shots"),
                  scores: goalkeeperScores,
                  misses: goalkeeperMisses,
                },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="result" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />

              <Bar
                dataKey="scores"
                name={t("Goals Scored")}
                fill="#16a34a"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="misses"
                name={t("Shots Missed")}
                fill="#dc2626"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* FASTBREAK PASS BREAKDOWN */}

      <section className="space-y-4 rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">
          {t("Fastbreak Pass Breakdown")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            label="Total Fastbreak Passes"
            value={String(totalFastbreakPasses)}
          />

          <InfoCard
            label="Player Scores"
            value={String(playerScores)}
          />

          <InfoCard
            label="Player Doesn't Score"
            value={String(playerDoesntScore)}
          />

          <InfoCard
            label="Miss Pass"
            value={String(missPasses)}
          />

          <InfoCard
            label="Unsuccessful Outcomes"
            value={String(unsuccessfulOutcomes)}
          />

          <InfoCard
            label="Fastbreak Success Rate"
            value={`${fastbreakSuccessRate}%`}
          />
        </div>

        <InfoCard
          label="Fastbreak Points"
          value={String(fastbreakPoints)}
        />

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[
                {
                  result: t("Fastbreak Passes"),
                  scores: playerScores,
                  noScore: playerDoesntScore,
                  missPass: missPasses,
                },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="result" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />

              <Bar
                dataKey="scores"
                name={t("Player Scores")}
                fill="#16a34a"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="noScore"
                name={t("Player Doesn't Score")}
                fill="#eab308"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="missPass"
                name={t("Miss Pass")}
                fill="#dc2626"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}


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

const shotTypes = ["9m", "7m", "6m", "Wing"] as const;

export default function ShotTypeAnalysisPage() {
  const { t } = useLanguage();
  const { activeMatch, selectedGoalkeeper, events } = useScouting();

  // Defensive shot statistics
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

  // Goalkeeper Shot statistics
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

  // Fastbreak Pass statistics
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shot Type Analysis"
        description="Detailed goalkeeper performance analysis by shot type."
      />

      {/* Active Match */}
      <section className="rounded-xl border bg-white p-4">
        <p className="text-sm text-gray-500">{t("Active Match")}</p>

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

      {/* Defensive Statistics */}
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

      {/* Save Percentage by Shot Type */}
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
                  style={{ width: `${item.savePercentage}%` }}
                />
              </div>

              <p className="text-xs text-gray-500">
                {item.saves} {t("saves")} / {item.attempts} {t("attempts")}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Saves vs Goals Chart */}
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

      {/* Goalkeeper Shot Breakdown */}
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

      {/* Fastbreak Pass Breakdown */}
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

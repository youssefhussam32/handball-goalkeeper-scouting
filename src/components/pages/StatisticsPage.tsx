
import InfoCard from "../ui/InfoCard";
import PageHeader from "../ui/PageHeader";
import { useScouting } from "../scouting/ScoutingContext";
import { useLanguage } from "../../i18n/LanguageContext";

export default function StatisticsPage() {
  const { t } = useLanguage();
  const {
    activeMatch,
    selectedGoalkeeper,
    events,
    totalPoints,
    positiveEvents,
    negativeEvents,
  } = useScouting();

  // Defensive statistics
  const defensiveEvents = events.filter(
    (event) =>
      ["9m", "7m", "6m", "Wing"].includes(event.shotType)
  );

  const saves = defensiveEvents.filter(
    (event) => event.action === "Save"
  ).length;

  const goals = defensiveEvents.filter(
    (event) => event.action === "Goal"
  ).length;

  const savePercentage =
    saves + goals > 0
      ? ((saves / (saves + goals)) * 100).toFixed(1)
      : "0.0";

  // Overall performance
  const overallSuccessRate =
    events.length > 0
      ? ((positiveEvents / events.length) * 100).toFixed(1)
      : "0.0";

  // Defensive shot types
  const shotTypes = ["9m", "7m", "6m", "Wing"] as const;

  const shotStatistics = shotTypes.map((type) => {
    const typeEvents = defensiveEvents.filter(
      (event) => event.shotType === type
    );

    return {
      type,
      attempts: typeEvents.length,
      points: typeEvents.reduce(
        (total, event) => total + event.points,
        0
      ),
      saves: typeEvents.filter(
        (event) => event.action === "Save"
      ).length,
      goals: typeEvents.filter(
        (event) => event.action === "Goal"
      ).length,
    };
  });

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

  const missPass = fastbreakEvents.filter(
    (event) => event.action === "Miss Pass"
  ).length;

  const unsuccessfulOutcomes =
    playerDoesntScore + missPass;

  const fastbreakPoints = fastbreakEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  const fastbreakSuccessRate =
    fastbreakEvents.length > 0
      ? ((playerScores / fastbreakEvents.length) * 100).toFixed(1)
      : "0.0";

  // Goalkeeper Shot statistics
  const goalkeeperShotEvents = events.filter(
    (event) => event.shotType === "Goalkeeper Shot"
  );

  const goalkeeperGoals = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Scores"
  ).length;

  const goalkeeperMisses = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Misses"
  ).length;

  const goalkeeperShotPoints = goalkeeperShotEvents.reduce(
    (total, event) => total + event.points,
    0
  );

  const goalkeeperShotSuccessRate =
    goalkeeperShotEvents.length > 0
      ? (
          (goalkeeperGoals / goalkeeperShotEvents.length) *
          100
        ).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statistics"
        description="Performance analysis for the selected goalkeeper."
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

      {/* Overall Performance */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            {t("Overall Performance")}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {t("Combined performance across defensive saves, fastbreak passes, and goalkeeper shots.")}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            label="Total Points"
            value={`${totalPoints > 0 ? "+" : ""}${totalPoints}`}
          />

          <InfoCard
            label="Total Events"
            value={String(events.length)}
          />

          <InfoCard
            label="Overall Success Rate"
            value={`${overallSuccessRate}%`}
          />

          <InfoCard
            label="Positive Events"
            value={String(positiveEvents)}
          />

          <InfoCard
            label="Negative Events"
            value={String(negativeEvents)}
          />
        </div>
      </section>

      {/* Defensive Statistics */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-gray-900">
          {t("Defensive Performance")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            label="Save Percentage"
            value={`${savePercentage}%`}
          />

          <InfoCard
            label="Total Saves"
            value={String(saves)}
          />

          <InfoCard
            label="Goals Conceded"
            value={String(goals)}
          />
        </div>
      </section>

      {/* Shot Type Breakdown */}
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
            </tbody>
          </table>
        </div>
      </section>

      {/* Fastbreak Pass Breakdown */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            {t("Fastbreak Pass Breakdown")}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {t("Goalkeeper outlet pass performance and teammate outcomes.")}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            label="Total Passes"
            value={String(fastbreakEvents.length)}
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
            value={String(missPass)}
          />

          <InfoCard
            label="Unsuccessful Outcomes"
            value={String(unsuccessfulOutcomes)}
          />

          <InfoCard
            label="Success Rate"
            value={`${fastbreakSuccessRate}%`}
          />

          <InfoCard
            label="Fastbreak Points"
            value={`${fastbreakPoints > 0 ? "+" : ""}${fastbreakPoints}`}
          />
        </div>

        <p className="mt-4 text-xs text-gray-500">
          {t("Unsuccessful Outcomes = Player Doesn't Score + Miss Pass. Success Rate = Player Scores ÷ Total Passes × 100.")}
        </p>
      </section>

      {/* Goalkeeper Shot Breakdown */}
      <section className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            {t("Goalkeeper Shot Breakdown")}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {t("Direct shooting performance by the goalkeeper.")}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <InfoCard
            label="Total Shots"
            value={String(goalkeeperShotEvents.length)}
          />

          <InfoCard
            label="Goals Scored"
            value={String(goalkeeperGoals)}
          />

          <InfoCard
            label="Shots Missed"
            value={String(goalkeeperMisses)}
          />

          <InfoCard
            label="Success Rate"
            value={`${goalkeeperShotSuccessRate}%`}
          />

          <InfoCard
            label="Goalkeeper Shot Points"
            value={`${goalkeeperShotPoints > 0 ? "+" : ""}${goalkeeperShotPoints}`}
          />
        </div>

        <p className="mt-4 text-xs text-gray-500">
          {t("Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100.")}
        </p>
      </section>
    </div>
  );
}

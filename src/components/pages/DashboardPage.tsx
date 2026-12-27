
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import InfoCard from "../ui/InfoCard";
import PageHeader from "../ui/PageHeader";
import { useScouting } from "../scouting/ScoutingContext";
import { useLanguage } from "../../i18n/LanguageContext";

export default function DashboardPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const {
    activeMatch,
    totalPoints,
    events,
    isRunning,
    selectedGoalkeeper,
  } = useScouting();

  const statistics = useMemo(() => {
    const saves = events.filter((event) => event.action === "Save").length;
    const goals = events.filter((event) => event.action === "Goal").length;

    const positiveEvents = events.filter(
      (event) => event.points > 0,
    ).length;

    const negativeEvents = events.filter(
      (event) => event.points < 0,
    ).length;

    const savePercentage =
      saves + goals > 0
        ? Math.round((saves / (saves + goals)) * 100)
        : 0;

    const overallSuccessRate =
      events.length > 0
        ? (positiveEvents / events.length) * 100
        : 0;

    const goalkeeperShotEvents = events.filter(
      (event) => event.shotType === "Goalkeeper Shot",
    );

    const goalkeeperGoals = goalkeeperShotEvents.filter(
      (event) => event.action === "Goalkeeper Scores",
    ).length;

    const goalkeeperMisses = goalkeeperShotEvents.filter(
      (event) => event.action === "Goalkeeper Misses",
    ).length;

    const goalkeeperShotPoints = goalkeeperShotEvents.reduce(
      (total, event) => total + event.points,
      0,
    );

    const goalkeeperShotSuccessRate =
      goalkeeperShotEvents.length > 0
        ? (goalkeeperGoals / goalkeeperShotEvents.length) * 100
        : 0;

    const fastbreakEvents = events.filter(
      (event) => event.shotType === "Fastbreak Pass",
    );

    const fastbreakPlayerScores = fastbreakEvents.filter(
      (event) => event.action === "Player Scores",
    ).length;

    const fastbreakPlayerDoesntScore = fastbreakEvents.filter(
      (event) => event.action === "Player Doesn't Score",
    ).length;

    const fastbreakMissPasses = fastbreakEvents.filter(
      (event) => event.action === "Miss Pass",
    ).length;

    const fastbreakPoints = fastbreakEvents.reduce(
      (total, event) => total + event.points,
      0,
    );

    const fastbreakSuccessRate =
      fastbreakEvents.length > 0
        ? (fastbreakPlayerScores / fastbreakEvents.length) * 100
        : 0;

    return {
      saves,
      goals,
      positiveEvents,
      negativeEvents,
      savePercentage,
      overallSuccessRate,
      goalkeeperShotEvents: goalkeeperShotEvents.length,
      goalkeeperGoals,
      goalkeeperMisses,
      goalkeeperShotPoints,
      goalkeeperShotSuccessRate,
      fastbreakEvents: fastbreakEvents.length,
      fastbreakPlayerScores,
      fastbreakPlayerDoesntScore,
      fastbreakMissPasses,
      fastbreakUnsuccessfulOutcomes:
        fastbreakPlayerDoesntScore + fastbreakMissPasses,
      fastbreakPoints,
      fastbreakSuccessRate,
    };
  }, [events]);

  const recentEvents = [...events]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your live match at a glance."
      />

      {/* Match Overview */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard
          label="Match"
          value={activeMatch?.matchName ?? "No match selected"}
        />

        <InfoCard
          label="Goalkeeper"
          value={selectedGoalkeeper?.name ?? "None selected"}
        />

        <InfoCard
          label="Keeper Score"
          value={`${totalPoints > 0 ? "+" : ""}${totalPoints}`}
        />

        <InfoCard
          label="Events recorded"
          value={String(events.length)}
        />
      </section>

      {/* Overall Performance */}
      <section className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <InfoCard
          label="Save Percentage"
          value={`${statistics.savePercentage}%`}
        />

        <InfoCard
          label="Overall Success Rate"
          value={`${statistics.overallSuccessRate.toFixed(1)}%`}
        />

        <InfoCard
          label="Positive Events"
          value={String(statistics.positiveEvents)}
        />

        <InfoCard
          label="Negative Events"
          value={String(statistics.negativeEvents)}
        />
      </section>

      {/* Goalkeeper Shot Performance */}
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            {t("Goalkeeper Shot Performance")}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {t("Direct shooting performance by the goalkeeper.")}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <InfoCard
            label="Total Shots"
            value={String(statistics.goalkeeperShotEvents)}
          />

          <InfoCard
            label="Goals Scored"
            value={String(statistics.goalkeeperGoals)}
          />

          <InfoCard
            label="Shots Missed"
            value={String(statistics.goalkeeperMisses)}
          />

          <InfoCard
            label="Success Rate"
            value={`${statistics.goalkeeperShotSuccessRate.toFixed(1)}%`}
          />

          <InfoCard
            label="Shot Points"
            value={`${statistics.goalkeeperShotPoints > 0 ? "+" : ""}${statistics.goalkeeperShotPoints}`}
          />
        </div>

        <p className="mt-4 text-xs text-slate-500">
          {t("Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100.")}
        </p>
      </section>

      {/* Fastbreak Performance */}
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            {t("Fastbreak Pass Breakdown")}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {t("Goalkeeper outlet pass performance and teammate outcomes.")}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <InfoCard
            label="Total Passes"
            value={String(statistics.fastbreakEvents)}
          />

          <InfoCard
            label="Player Scores"
            value={String(statistics.fastbreakPlayerScores)}
          />

          <InfoCard
            label="Player Doesn't Score"
            value={String(statistics.fastbreakPlayerDoesntScore)}
          />

          <InfoCard
            label="Miss Pass"
            value={String(statistics.fastbreakMissPasses)}
          />

          <InfoCard
            label="Unsuccessful Outcomes"
            value={String(statistics.fastbreakUnsuccessfulOutcomes)}
          />

          <InfoCard
            label="Success Rate"
            value={`${statistics.fastbreakSuccessRate.toFixed(1)}%`}
          />

          <InfoCard
            label="Fastbreak Points"
            value={`${statistics.fastbreakPoints > 0 ? "+" : ""}${statistics.fastbreakPoints}`}
          />
        </div>

        <p className="mt-4 text-xs text-slate-500">
          {t("Unsuccessful Outcomes = Player Doesn't Score + Miss Pass. Success Rate = Player Scores ÷ Total Passes × 100.")}
        </p>
      </section>

      {/* Live Scouting */}
      <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {t("Live Scouting")}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {isRunning
                ? t("The match timer is running.")
                : t("The match timer is paused.")}
            </p>
          </div>

          <button
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            onClick={() => navigate("/live-scouting")}
            type="button"
          >
            {t("Open scouting")}
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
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
                {recentEvents.map((event) => (
                  <tr
                    key={event.id}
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
    </>
  );
}

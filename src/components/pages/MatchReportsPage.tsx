import { useEffect, useMemo, useState } from "react";
import { FileText, LoaderCircle } from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { db } from "../../db/database";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../../types/scouting";

import PageHeader from "../ui/PageHeader";
import { useScouting } from "../scouting/ScoutingContext";
import { useLanguage } from "../../i18n/LanguageContext";

const shotTypes = ["9m", "7m", "6m", "Wing"] as const;

type ShotStatistic = {
  type: string;
  saves: number;
  goals: number;
  attempts: number;
  savePercentage: number;
  points: number;
};

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

function calculateStatistics(events: ScoutingEvent[]) {
  const saves = events.filter(
    (event) => event.action === "Save"
  ).length;

  const goals = events.filter(
    (event) => event.action === "Goal"
  ).length;

  const totalShots = saves + goals;

  const points = events.reduce(
    (total, event) => total + event.points,
    0
  );

  const positiveEvents = events.filter(
    (event) => event.points > 0
  ).length;

  const overallSuccessRate =
    events.length > 0
      ? (positiveEvents / events.length) * 100
      : 0;

  const shotStatistics: ShotStatistic[] = shotTypes.map((type) => {
    const typeEvents = events.filter(
      (event) => event.shotType === type
    );

    const typeSaves = typeEvents.filter(
      (event) => event.action === "Save"
    ).length;

    const typeGoals = typeEvents.filter(
      (event) => event.action === "Goal"
    ).length;

    const attempts = typeSaves + typeGoals;

    return {
      type,
      saves: typeSaves,
      goals: typeGoals,
      attempts,
      savePercentage:
        attempts > 0 ? (typeSaves / attempts) * 100 : 0,
      points: typeEvents.reduce(
        (total, event) => total + event.points,
        0
      ),
    };
  });

  const fastbreakEvents = events.filter(
    (event) => event.shotType === "Fastbreak Pass"
  );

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
      ? (goalkeeperGoals / goalkeeperShotEvents.length) * 100
      : 0;

  const successfulPasses = fastbreakEvents.filter(
    (event) => event.action === "Player Scores"
  ).length;

  const playerDoesNotScore = fastbreakEvents.filter(
    (event) => event.action === "Player Doesn't Score"
  ).length;

  const missedPasses = fastbreakEvents.filter(
    (event) => event.action === "Miss Pass"
  ).length;

  return {
    saves,
    goals,
    totalShots,
    points,
    positiveEvents,
    overallSuccessRate,
    savePercentage:
      totalShots > 0 ? (saves / totalShots) * 100 : 0,
    totalEvents: events.length,
    shotStatistics,
    fastbreakTotal: fastbreakEvents.length,
    successfulPasses,
    playerDoesNotScore,
    missedPasses,
    fastbreakPoints: fastbreakEvents.reduce(
      (total, event) => total + event.points,
      0
    ),
    goalkeeperShotEvents: goalkeeperShotEvents.length,
    goalkeeperGoals,
    goalkeeperMisses,
    goalkeeperShotPoints,
    goalkeeperShotSuccessRate,
  };
}

function safeFileName(value: string) {
  return (
    value
      .trim()
      .replace(/[^a-z0-9-_]+/gi, "-")
      .replace(/^-+|-+$/g, "") || "match-report"
  );
}

export default function MatchReportsPage() {
  const { t, direction } = useLanguage();
  const {
    activeMatch,
    selectedGoalkeeper: activeSelectedGoalkeeper,
  } = useScouting();

  const [matches, setMatches] = useState<Match[]>([]);
  const [goalkeepers, setGoalkeepers] = useState<Goalkeeper[]>([]);
  const [events, setEvents] = useState<ScoutingEvent[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [error, setError] = useState("");

  const selectedMatch = useMemo(
    () => activeMatch ?? matches[0],
    [activeMatch, matches]
  );

  const matchId =
    selectedMatch?.id === undefined ? "" : String(selectedMatch.id);

  useEffect(() => {
    let cancelled = false;

    async function loadMatches() {
      try {
        setIsLoading(true);
        setError("");

        const savedMatches = await db.matches
          .orderBy("createdAt")
          .reverse()
          .toArray();

        if (cancelled) return;

        setMatches(savedMatches);
      } catch {
        if (!cancelled) {
          setError("Unable to load saved matches.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadMatches();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    setGoalkeepers([]);
    setEvents([]);

    if (!matchId) return;

    async function loadGoalkeepers() {
      try {
        setError("");

        const savedGoalkeepers = await db.goalkeepers
          .where("matchId")
          .equals(Number(matchId))
          .toArray();

        if (cancelled) return;

        setGoalkeepers(savedGoalkeepers);
      } catch {
        if (!cancelled) {
          setError("Unable to load goalkeepers.");
        }
      }
    }

    loadGoalkeepers();

    return () => {
      cancelled = true;
    };
  }, [matchId]);

  const selectedGoalkeeper = useMemo(() => {
    const activeGoalkeeper =
      activeMatch?.id === selectedMatch?.id
        ? goalkeepers.find(
            (goalkeeper) =>
              goalkeeper.id === activeSelectedGoalkeeper?.id
          )
        : undefined;

    return activeGoalkeeper ?? goalkeepers[0];
  }, [
    activeMatch?.id,
    activeSelectedGoalkeeper?.id,
    goalkeepers,
    selectedMatch?.id,
  ]);

  const goalkeeperId =
    selectedGoalkeeper?.id === undefined
      ? ""
      : String(selectedGoalkeeper.id);

  useEffect(() => {
    let cancelled = false;

    setEvents([]);

    if (!matchId || !goalkeeperId) return;

    async function loadEvents() {
      try {
        setIsLoadingEvents(true);
        setError("");

        const savedEvents = await db.events
          .where("matchId")
          .equals(Number(matchId))
          .and(
            (event) =>
              event.goalkeeperId === Number(goalkeeperId)
          )
          .toArray();

        if (cancelled) return;

        savedEvents.sort(
          (a, b) => a.period - b.period || a.time - b.time
        );

        setEvents(savedEvents);
      } catch {
        if (!cancelled) {
          setError("Unable to load scouting events.");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingEvents(false);
        }
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [matchId, goalkeeperId]);

  const statistics = useMemo(
    () => calculateStatistics(events),
    [events]
  );

  const fileName = safeFileName(
    `${selectedMatch?.matchName ?? "match"}-${selectedGoalkeeper?.name ?? "goalkeeper"}`
  );

  const eventRows = events.map((event, index) => ({
    "No.": index + 1,
    Period: event.period,
    Time: formatTime(event.time),
    "Shot Type": event.shotType,
    Action: event.action,
    Points: event.points,
  }));

  // PDF EXPORT - ENGLISH ONLY

async function exportPDF() {
  if (!selectedMatch || !selectedGoalkeeper) return;

  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const fontName = "helvetica";

  const tableStyles = {
    font: fontName,
    fontSize: 9,
    cellPadding: 3,
    halign: "left" as const,
  };

  const headStyles = {
    fillColor: [30, 64, 175] as [number, number, number],
    font: fontName,
    halign: "left" as const,
  };

  try {
    doc.setFont(fontName, "normal");
    doc.setR2L(false);

    // Section heading
    const writeHeading = (title: string) => {
      doc.setFont(fontName, "bold");
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text(title, 14, 22);
    };

    // --------------------------------
    // PAGE 1: MATCH INFORMATION
    // --------------------------------

    doc.setFontSize(20);
    doc.setTextColor(30, 64, 175);
    doc.text("Handball Scouting ERP", 14, 18);

    doc.setFontSize(15);
    doc.setTextColor(30, 41, 59);
    doc.text("Goalkeeper Match Report", 14, 28);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);

    const generatedDate = new Date().toLocaleString("en-US");
    doc.text(`Generated: ${generatedDate}`, 14, 35);

    doc.setFont(fontName, "bold");
    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59);
    doc.text("Match Information", 14, 49);

    autoTable(doc, {
      startY: 55,
      head: [["Field", "Details"]],
      body: [
        ["Match", selectedMatch.matchName],
        ["Competition", selectedMatch.competition || "-"],
        ["Date", selectedMatch.matchDate],
        [
          "Teams",
          `${selectedMatch.homeTeam} vs ${selectedMatch.awayTeam}`,
        ],
        ["Venue", selectedMatch.venue || "-"],
        [
          "Goalkeeper",
          `${selectedGoalkeeper.name} (#${selectedGoalkeeper.jerseyNumber})`,
        ],
      ],
      theme: "grid",
      headStyles,
      styles: tableStyles,
    });

    // --------------------------------
    // PAGE 2: PERFORMANCE SUMMARY
    // --------------------------------

    doc.addPage();

    writeHeading("Performance Summary");

    autoTable(doc, {
      startY: 30,
      head: [["Metric", "Value"]],
      body: [
        ["Keeper Score", String(statistics.points)],
        ["Total Shots", String(statistics.totalShots)],
        ["Goals Conceded", String(statistics.goals)],
        ["Total Saves", String(statistics.saves)],
        [
          "Save Percentage",
          `${statistics.savePercentage.toFixed(1)}%`,
        ],
        [
          "Overall Success Rate",
          `${statistics.overallSuccessRate.toFixed(1)}%`,
        ],
        ["Total Scouting Events", String(statistics.totalEvents)],
      ],
      theme: "striped",
      headStyles,
      styles: tableStyles,
    });

    // --------------------------------
    // PAGE 3: SHOT TYPE ANALYSIS
    // --------------------------------

    doc.addPage();

    writeHeading("Shot Type Analysis");

    autoTable(doc, {
      startY: 30,
      head: [[
        "Shot Type",
        "Saves",
        "Goals",
        "Attempts",
        "Save %",
        "Points",
      ]],
      body: statistics.shotStatistics.map((item) => [
        item.type,
        String(item.saves),
        String(item.goals),
        String(item.attempts),
        `${item.savePercentage.toFixed(1)}%`,
        String(item.points),
      ]),
      theme: "grid",
      headStyles,
      styles: {
        ...tableStyles,
        fontSize: 8,
      },
    });

    // --------------------------------
    // PAGE 4: FASTBREAK PASS ANALYSIS
    // --------------------------------

    doc.addPage();

    writeHeading("Fastbreak Pass Analysis");

    autoTable(doc, {
      startY: 30,
      head: [["Metric", "Value"]],
      body: [
        ["Total Passes", String(statistics.fastbreakTotal)],
        ["Player Scores", String(statistics.successfulPasses)],
        ["Player Doesn't Score", String(statistics.playerDoesNotScore)],
        ["Miss Pass", String(statistics.missedPasses)],
        ["Fastbreak Points", String(statistics.fastbreakPoints)],
      ],
      theme: "striped",
      headStyles,
      styles: tableStyles,
    });

    // --------------------------------
    // PAGE 5: GOALKEEPER SHOT ANALYSIS
    // --------------------------------

    doc.addPage();

    writeHeading("Goalkeeper Shot Analysis");

    autoTable(doc, {
      startY: 30,
      head: [["Metric", "Value"]],
      body: [
        ["Goalkeeper Shots", String(statistics.goalkeeperShotEvents)],
        ["Goals Scored", String(statistics.goalkeeperGoals)],
        ["Shots Missed", String(statistics.goalkeeperMisses)],
        [
          "Success Rate",
          `${statistics.goalkeeperShotSuccessRate.toFixed(1)}%`,
        ],
        ["Goalkeeper Shot Points", String(statistics.goalkeeperShotPoints)],
      ],
      theme: "striped",
      headStyles,
      styles: tableStyles,
    });

    // --------------------------------
    // PAGE 6: DETAILED SCOUTING EVENTS
    // --------------------------------

    doc.addPage();

    writeHeading("Detailed Scouting Events");

    autoTable(doc, {
      startY: 30,
      head: [[
        "No.",
        "Half",
        "Time",
        "Shot Type",
        "Action",
        "Points",
      ]],
      body: eventRows.map((row) => [
        String(row["No."]),
        String(row.Period),
        row.Time,
        row["Shot Type"],
        row.Action,
        String(row.Points),
      ]),
      theme: "grid",
      headStyles,
      styles: {
        ...tableStyles,
        fontSize: 8,
        cellPadding: 2.5,
      },
      margin: {
        top: 30,
        left: 14,
        right: 14,
        bottom: 18,
      },
      showHead: "everyPage",
      rowPageBreak: "avoid",
    });

    // --------------------------------
    // FOOTER ON EVERY PAGE
    // --------------------------------

    const totalPages = doc.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page);

      doc.setFont(fontName, "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);

      doc.text(
        "Generated by Handball Scouting ERP",
        pageWidth / 2,
        pageHeight - 8,
        { align: "center" }
      );

      doc.text(
        `Page ${page} of ${totalPages}`,
        pageWidth - 14,
        pageHeight - 8,
        { align: "right" }
      );
    }

    doc.save(`${fileName}.pdf`);
  } catch (error) {
    console.error("PDF export failed:", error);
    window.alert("Could not generate the PDF. Please try again.");
  }
}


  const canExport =
    Boolean(selectedMatch && selectedGoalkeeper) &&
    !isLoadingEvents;

  return (
    <div className="space-y-6" dir={direction}>
      <PageHeader
        title={t("Match Reports")}
        description={t("Generate and export detailed goalkeeper performance reports.")}
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t(error)}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          {t("Loading saved matches...")}
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <FileText size={28} className="mx-auto text-slate-400" />
          <h2 className="mt-4 font-semibold text-slate-900">
            {t("No matches available")}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {t("Create a match and record scouting events before generating a report.")}
          </p>
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="font-semibold text-slate-900">
                {t("Export Match Report")}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {t("Download the complete goalkeeper performance report as a PDF.")}
              </p>
            </div>

            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">
                  {t("Active Match")}
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedMatch?.matchName ?? t("No match selected")}
                </p>
                {selectedMatch && (
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedMatch.homeTeam} vs {selectedMatch.awayTeam}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">
                  {t("Goalkeeper")}
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedGoalkeeper
                    ? `${selectedGoalkeeper.name} (#${selectedGoalkeeper.jerseyNumber})`
                    : t("None selected")}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={exportPDF}
              disabled={!canExport}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <FileText size={18} />
              {t("Download PDF")}
            </button>

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              {t("The PDF includes match information, performance summary, shot type analysis, fastbreak analysis, goalkeeper shot analysis, and the detailed scouting event log.")}
            </p>
          </section>

          {goalkeepers.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {t("This match has no registered goalkeepers. Add a goalkeeper from Match Info before generating a report.")}
            </div>
          ) : (
            <>
              <section className="space-y-3">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    {t("Performance Overview")}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {t("Statistics for the selected goalkeeper.")}
                  </p>
                </div>

                {isLoadingEvents ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    <LoaderCircle
                      size={20}
                      className="mx-auto mb-2 animate-spin"
                    />
                    {t("Loading scouting events...")}
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    {[
                      {
                        label: "Total Saves",
                        value: statistics.saves,
                        color: "text-emerald-600",
                      },
                      {
                        label: "Goals Conceded",
                        value: statistics.goals,
                        color: "text-rose-600",
                      },
                      {
                        label: "Save Percentage",
                        value: `${statistics.savePercentage.toFixed(1)}%`,
                        color: "text-blue-600",
                      },
                      {
                        label: "Keeper Score",
                        value: statistics.points,
                        color: "text-violet-600",
                      },
                      {
                        label: "Overall Success Rate",
                        value: `${statistics.overallSuccessRate.toFixed(1)}%`,
                        color: "text-emerald-600",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <p className="text-sm text-slate-500">
                          {t(item.label)}
                        </p>
                        <p
                          className={`mt-2 text-2xl font-bold tabular-nums ${item.color}`}
                        >
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {!isLoadingEvents && (
                <>
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 font-semibold text-slate-900">
                      {t("Shot Type Analysis")}
                    </h2>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                            <th className="px-3 py-3">{t("Shot Type")}</th>
                            <th className="px-3 py-3 text-right">{t("Saves")}</th>
                            <th className="px-3 py-3 text-right">{t("Goals")}</th>
                            <th className="px-3 py-3 text-right">{t("Attempts")}</th>
                            <th className="px-3 py-3 text-right">{t("Save %")}</th>
                            <th className="px-3 py-3 text-right">{t("Points")}</th>
                          </tr>
                        </thead>

                        <tbody>
                          {statistics.shotStatistics.map((item) => (
                            <tr
                              key={item.type}
                              className="border-b border-slate-100 last:border-0"
                            >
                              <th className="px-3 py-3 font-semibold text-slate-800">
                                {t(item.type)}
                              </th>
                              <td className="px-3 py-3 text-right text-emerald-700">
                                {item.saves}
                              </td>
                              <td className="px-3 py-3 text-right text-rose-600">
                                {item.goals}
                              </td>
                              <td className="px-3 py-3 text-right">
                                {item.attempts}
                              </td>
                              <td className="px-3 py-3 text-right font-medium">
                                {item.savePercentage.toFixed(1)}%
                              </td>
                              <td className="px-3 py-3 text-right">
                                {item.points}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 font-semibold text-slate-900">
                      {t("Fastbreak Pass Analysis")}
                    </h2>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {[
                        {
                          label: "Total Passes",
                          value: statistics.fastbreakTotal,
                        },
                        {
                          label: "Player Scores",
                          value: statistics.successfulPasses,
                        },
                        {
                          label: "Player Doesn't Score",
                          value: statistics.playerDoesNotScore,
                        },
                        {
                          label: "Miss Pass",
                          value: statistics.missedPasses,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl bg-slate-50 p-4"
                        >
                          <p className="text-xs text-slate-500">
                            {t(item.label)}
                          </p>
                          <p className="mt-2 text-xl font-bold text-slate-900">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-slate-500">
                      {t("Player Doesn't Score and Miss Pass are reported separately because they represent different outcomes.")}
                    </p>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-4">
                      <h2 className="font-semibold text-slate-900">
                        {t("Goalkeeper Shot Analysis")}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        {t("Direct shooting performance by the goalkeeper.")}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {[
                        {
                          label: "Total Shots",
                          value: statistics.goalkeeperShotEvents,
                        },
                        {
                          label: "Goals Scored",
                          value: statistics.goalkeeperGoals,
                        },
                        {
                          label: "Shots Missed",
                          value: statistics.goalkeeperMisses,
                        },
                        {
                          label: "Success Rate",
                          value: `${statistics.goalkeeperShotSuccessRate.toFixed(1)}%`,
                        },
                        {
                          label: "Goalkeeper Shot Points",
                          value: statistics.goalkeeperShotPoints,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl bg-slate-50 p-4"
                        >
                          <p className="text-sm text-slate-500">
                            {t(item.label)}
                          </p>
                          <p className="mt-2 text-2xl font-bold text-slate-900">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-xs text-slate-500">
                      {t("Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100.")}
                    </p>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-semibold text-slate-900">
                          {t("Scouting Event Log")}
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                          {events.length} {t("recorded events")}
                        </p>
                      </div>
                    </div>

                    {events.length === 0 ? (
                      <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
                        {t("No scouting events recorded for this goalkeeper.")}
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[550px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                              <th className="px-3 py-3">{t("No.")}</th>
                              <th className="px-3 py-3">{t("Period")}</th>
                              <th className="px-3 py-3">{t("Time")}</th>
                              <th className="px-3 py-3">{t("Shot Type")}</th>
                              <th className="px-3 py-3">{t("Action")}</th>
                              <th className="px-3 py-3 text-right">{t("Points")}</th>
                            </tr>
                          </thead>

                          <tbody>
                            {eventRows.map((row) => (
                              <tr
                                key={row["No."]}
                                className="border-b border-slate-100 last:border-0"
                              >
                                <td className="px-3 py-3">
                                  {row["No."]}
                                </td>
                                <td className="px-3 py-3">
                                  {row.Period}
                                </td>
                                <td className="px-3 py-3 font-mono">
                                  {row.Time}
                                </td>
                                <td className="px-3 py-3">
                                  {t(row["Shot Type"])}
                                </td>
                                <td className="px-3 py-3">
                                  {t(row.Action)}
                                </td>
                                <td className="px-3 py-3 text-right font-semibold">
                                  {row.Points > 0 ? "+" : ""}
                                  {row.Points}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
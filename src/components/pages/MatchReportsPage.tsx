
import { useEffect, useMemo, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  FileText,
  LoaderCircle,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import Papa from "papaparse";

import { db } from "../../db/database";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../../types/scouting";

import PageHeader from "../ui/PageHeader";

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
  return value
    .trim()
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/^-+|-+$/g, "") || "match-report";
}

export default function MatchReportsPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [goalkeepers, setGoalkeepers] = useState<Goalkeeper[]>([]);
  const [events, setEvents] = useState<ScoutingEvent[]>([]);

  const [matchId, setMatchId] = useState("");
  const [goalkeeperId, setGoalkeeperId] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [error, setError] = useState("");

  // Load saved matches.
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

        if (savedMatches.length > 0) {
          setMatchId(String(savedMatches[0].id));
        } else {
          setMatchId("");
        }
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

  // Load goalkeepers whenever the selected match changes.
  useEffect(() => {
    let cancelled = false;

    setGoalkeepers([]);
    setGoalkeeperId("");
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

        if (savedGoalkeepers.length > 0) {
          setGoalkeeperId(String(savedGoalkeepers[0].id));
        }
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

  // Load scouting events for the selected goalkeeper.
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
          (a, b) => a.half - b.half || a.time - b.time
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

  const selectedMatch = useMemo(
    () => matches.find((match) => String(match.id) === matchId),
    [matches, matchId]
  );

  const selectedGoalkeeper = useMemo(
    () =>
      goalkeepers.find(
        (goalkeeper) => String(goalkeeper.id) === goalkeeperId
      ),
    [goalkeepers, goalkeeperId]
  );

  const statistics = useMemo(
    () => calculateStatistics(events),
    [events]
  );

  const fileName = safeFileName(
    `${selectedMatch?.matchName ?? "match"}-${selectedGoalkeeper?.name ?? "goalkeeper"}`
  );

  // Prepare detailed event rows used by all export formats.
  const eventRows = events.map((event, index) => ({
    "No.": index + 1,
    Half: event.half,
    Time: formatTime(event.time),
    "Shot Type": event.shotType,
    Action: event.action,
    Points: event.points,
  }));

  // PDF export.
  function exportPDF() {
    if (!selectedMatch || !selectedGoalkeeper) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(20);
    doc.setTextColor(30, 64, 175);
    doc.text("COURTSIDE", 14, 18);

    doc.setFontSize(15);
    doc.setTextColor(30, 41, 59);
    doc.text("Goalkeeper Match Report", 14, 28);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Generated: ${new Date().toLocaleString()}`,
      14,
      35
    );

    autoTable(doc, {
      startY: 42,
      head: [["Match Information", "Details"]],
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
      headStyles: {
        fillColor: [30, 64, 175],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
    });

    const docWithTable = doc as jsPDF & {
      lastAutoTable?: { finalY: number };
    };

    let nextY = (docWithTable.lastAutoTable?.finalY ?? 42) + 10;

    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text("Performance Summary", 14, nextY);

    autoTable(doc, {
      startY: nextY + 4,
      head: [["Metric", "Value"]],
      body: [
        ["Keeper Score", String(statistics.points)],
        ["Total Shots", String(statistics.totalShots)],
        ["Goals Conceded", String(statistics.goals)],
        ["Total Saves", String(statistics.saves)],
        ["Save Percentage", `${statistics.savePercentage.toFixed(1)}%`],
        [
          "Overall Success Rate",
          `${statistics.overallSuccessRate.toFixed(1)}%`,
        ],
        [
          "Goalkeeper Shots",
          String(statistics.goalkeeperShotEvents),
        ],
        [
          "Goalkeeper Goals Scored",
          String(statistics.goalkeeperGoals),
        ],
        [
          "Goalkeeper Shots Missed",
          String(statistics.goalkeeperMisses),
        ],
        [
          "Goalkeeper Shot Success Rate",
          `${statistics.goalkeeperShotSuccessRate.toFixed(1)}%`,
        ],
        [
          "Goalkeeper Shot Points",
          String(statistics.goalkeeperShotPoints),
        ],
        ["Total Scouting Events", String(statistics.totalEvents)],
      ],
      theme: "striped",
      headStyles: {
        fillColor: [30, 64, 175],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
    });

    nextY = (docWithTable.lastAutoTable?.finalY ?? nextY) + 10;

    doc.setFontSize(12);
    doc.text("Shot Type Analysis", 14, nextY);

    autoTable(doc, {
      startY: nextY + 4,
      head: [
        ["Shot Type", "Saves", "Goals", "Attempts", "Save %", "Points"],
      ],
      body: statistics.shotStatistics.map((item) => [
        item.type,
        String(item.saves),
        String(item.goals),
        String(item.attempts),
        `${item.savePercentage.toFixed(1)}%`,
        String(item.points),
      ]),
      theme: "grid",
      headStyles: {
        fillColor: [30, 64, 175],
      },
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
    });

    nextY = (docWithTable.lastAutoTable?.finalY ?? nextY) + 10;

    doc.setFontSize(12);
    doc.text("Fastbreak Pass Analysis", 14, nextY);

    autoTable(doc, {
      startY: nextY + 4,
      head: [["Metric", "Value"]],
      body: [
        ["Total Passes", String(statistics.fastbreakTotal)],
        ["Player Scores", String(statistics.successfulPasses)],
        [
          "Player Doesn't Score",
          String(statistics.playerDoesNotScore),
        ],
        ["Miss Pass", String(statistics.missedPasses)],
        ["Fastbreak Points", String(statistics.fastbreakPoints)],
      ],
      theme: "striped",
      headStyles: {
        fillColor: [30, 64, 175],
      },
      styles: {
        fontSize: 9,
        cellPadding: 3,
      },
    });

    nextY = (docWithTable.lastAutoTable?.finalY ?? nextY) + 10;

    doc.setFontSize(12);
    doc.text("Detailed Scouting Events", 14, nextY);

    autoTable(doc, {
      startY: nextY + 4,
      head: [["No.", "Half", "Time", "Shot Type", "Action", "Points"]],
      body: eventRows.map((row) => [
        String(row["No."]),
        String(row.Half),
        row.Time,
        row["Shot Type"],
        row.Action,
        String(row.Points),
      ]),
      theme: "grid",
      headStyles: {
        fillColor: [30, 64, 175],
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5,
      },
      margin: {
        left: 14,
        right: 14,
      },
    });

    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      "Generated by COURTSIDE Handball Scouting",
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" }
    );

    doc.save(`${fileName}.pdf`);
  }

  // Excel export.
  function exportExcel() {
    if (!selectedMatch || !selectedGoalkeeper) return;

    const workbook = XLSX.utils.book_new();

    const matchSheet = XLSX.utils.aoa_to_sheet([
      ["COURTSIDE - MATCH REPORT"],
      [],
      ["Match Information", "Details"],
      ["Match", selectedMatch.matchName],
      ["Competition", selectedMatch.competition],
      ["Date", selectedMatch.matchDate],
      [
        "Home Team",
        selectedMatch.homeTeam,
      ],
      [
        "Away Team",
        selectedMatch.awayTeam,
      ],
      ["Venue", selectedMatch.venue],
      [],
      ["Goalkeeper", selectedGoalkeeper.name],
      ["Jersey Number", selectedGoalkeeper.jerseyNumber],
    ]);

    const summarySheet = XLSX.utils.json_to_sheet([
      { Metric: "Total Saves", Value: statistics.saves },
      { Metric: "Goals Conceded", Value: statistics.goals },
      { Metric: "Total Shots", Value: statistics.totalShots },
      {
        Metric: "Save Percentage",
        Value: `${statistics.savePercentage.toFixed(1)}%`,
      },
      { Metric: "Keeper Score", Value: statistics.points },
      {
        Metric: "Overall Success Rate",
        Value: `${statistics.overallSuccessRate.toFixed(1)}%`,
      },
      {
        Metric: "Goalkeeper Shots",
        Value: statistics.goalkeeperShotEvents,
      },
      {
        Metric: "Goalkeeper Goals Scored",
        Value: statistics.goalkeeperGoals,
      },
      {
        Metric: "Goalkeeper Shots Missed",
        Value: statistics.goalkeeperMisses,
      },
      {
        Metric: "Goalkeeper Shot Success Rate",
        Value: `${statistics.goalkeeperShotSuccessRate.toFixed(1)}%`,
      },
      {
        Metric: "Goalkeeper Shot Points",
        Value: statistics.goalkeeperShotPoints,
      },
      { Metric: "Total Events", Value: statistics.totalEvents },
    ]);

    const shotSheet = XLSX.utils.json_to_sheet(
      statistics.shotStatistics.map((item) => ({
        "Shot Type": item.type,
        Saves: item.saves,
        Goals: item.goals,
        Attempts: item.attempts,
        "Save Percentage": `${item.savePercentage.toFixed(1)}%`,
        Points: item.points,
      }))
    );

    const fastbreakSheet = XLSX.utils.json_to_sheet([
      {
        Metric: "Total Passes",
        Value: statistics.fastbreakTotal,
      },
      {
        Metric: "Player Scores",
        Value: statistics.successfulPasses,
      },
      {
        Metric: "Player Doesn't Score",
        Value: statistics.playerDoesNotScore,
      },
      {
        Metric: "Miss Pass",
        Value: statistics.missedPasses,
      },
      {
        Metric: "Fastbreak Points",
        Value: statistics.fastbreakPoints,
      },
    ]);

    const eventsSheet = XLSX.utils.json_to_sheet(eventRows);

    XLSX.utils.book_append_sheet(workbook, matchSheet, "Match Info");
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");
    XLSX.utils.book_append_sheet(workbook, shotSheet, "Shot Analysis");
    XLSX.utils.book_append_sheet(workbook, fastbreakSheet, "Fastbreak");
    XLSX.utils.book_append_sheet(workbook, eventsSheet, "Events");

    XLSX.writeFile(workbook, `${fileName}.xlsx`);
  }

  // CSV export.
  function exportCSV() {
    if (!selectedMatch || !selectedGoalkeeper) return;

    const csvData = Papa.unparse({
      fields: ["No.", "Half", "Time", "Shot Type", "Action", "Points"],
      data:
        eventRows.length > 0
          ? eventRows.map((row) => [
              row["No."],
              row.Half,
              row.Time,
              row["Shot Type"],
              row.Action,
              row.Points,
            ])
          : [["", "", "", "", "", ""]],
    });

    const blob = new Blob(["\uFEFF", csvData], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${fileName}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  const canExport =
    Boolean(selectedMatch && selectedGoalkeeper) &&
    !isLoadingEvents;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Match Reports"
        description="Generate and export detailed goalkeeper performance reports."
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          Loading saved matches...
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <FileText
            size={28}
            className="mx-auto text-slate-400"
          />
          <h2 className="mt-4 font-semibold text-slate-900">
            No matches available
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create a match and record scouting events before
            generating a report.
          </p>
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="font-semibold text-slate-900">
                Report Selection
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose a match and goalkeeper to prepare the report.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="report-match"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Match
                </label>

                <select
                  id="report-match"
                  value={matchId}
                  onChange={(event) => setMatchId(event.target.value)}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  htmlFor="report-goalkeeper"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Goalkeeper
                </label>

                <select
                  id="report-goalkeeper"
                  value={goalkeeperId}
                  onChange={(event) =>
                    setGoalkeeperId(event.target.value)
                  }
                  disabled={goalkeepers.length === 0}
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50"
                >
                  {goalkeepers.length === 0 ? (
                    <option value="">
                      No goalkeepers available
                    </option>
                  ) : (
                    goalkeepers.map((goalkeeper) => (
                      <option
                        key={goalkeeper.id}
                        value={goalkeeper.id}
                      >
                        {goalkeeper.name} (#{goalkeeper.jerseyNumber})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {selectedMatch && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="font-semibold text-slate-800">
                    {selectedMatch.homeTeam} vs {selectedMatch.awayTeam}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedMatch.competition || "No competition"} ·{" "}
                    {selectedMatch.matchDate}
                  </p>
                </div>

                {selectedGoalkeeper && (
                  <p className="text-sm font-medium text-blue-700">
                    {selectedGoalkeeper.name}
                  </p>
                )}
              </div>
            )}
          </section>

          {goalkeepers.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              This match has no registered goalkeepers. Add a goalkeeper
              from Match Info before generating a report.
            </div>
          ) : (
            <>
              <section className="space-y-3">
                <div>
                  <h2 className="font-semibold text-slate-900">
                    Performance Overview
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Statistics for the selected goalkeeper.
                  </p>
                </div>

                {isLoadingEvents ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    <LoaderCircle
                      size={20}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Loading scouting events...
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
                          {item.label}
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
                      Shot Type Analysis
                    </h2>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[520px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                            <th className="px-3 py-3">Shot Type</th>
                            <th className="px-3 py-3 text-right">Saves</th>
                            <th className="px-3 py-3 text-right">Goals</th>
                            <th className="px-3 py-3 text-right">Attempts</th>
                            <th className="px-3 py-3 text-right">Save %</th>
                            <th className="px-3 py-3 text-right">Points</th>
                          </tr>
                        </thead>

                        <tbody>
                          {statistics.shotStatistics.map((item) => (
                            <tr
                              key={item.type}
                              className="border-b border-slate-100 last:border-0"
                            >
                              <th className="px-3 py-3 font-semibold text-slate-800">
                                {item.type}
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
                      Fastbreak Pass Analysis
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
                            {item.label}
                          </p>
                          <p className="mt-2 text-xl font-bold text-slate-900">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-slate-500">
                      Player Doesn't Score and Miss Pass are reported
                      separately because they represent different outcomes.
                    </p>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-4">
                      <h2 className="font-semibold text-slate-900">
                        Goalkeeper Shot Analysis
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Direct shooting performance by the goalkeeper.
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
                          <p className="text-sm text-slate-500">{item.label}</p>
                          <p className="mt-2 text-2xl font-bold text-slate-900">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-xs text-slate-500">
                      Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100.
                    </p>
                  </section>

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-semibold text-slate-900">
                          Scouting Event Log
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                          {events.length} recorded events
                        </p>
                      </div>
                    </div>

                    {events.length === 0 ? (
                      <p className="rounded-lg bg-slate-50 p-5 text-center text-sm text-slate-500">
                        No scouting events recorded for this goalkeeper.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[550px] text-left text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                              <th className="px-3 py-3">No.</th>
                              <th className="px-3 py-3">Half</th>
                              <th className="px-3 py-3">Time</th>
                              <th className="px-3 py-3">Shot Type</th>
                              <th className="px-3 py-3">Action</th>
                              <th className="px-3 py-3 text-right">Points</th>
                            </tr>
                          </thead>

                          <tbody>
                            {eventRows.map((row) => (
                              <tr
                                key={row["No."]}
                                className="border-b border-slate-100 last:border-0"
                              >
                                <td className="px-3 py-3">{row["No."]}</td>
                                <td className="px-3 py-3">{row.Half}</td>
                                <td className="px-3 py-3 font-mono">
                                  {row.Time}
                                </td>
                                <td className="px-3 py-3">
                                  {row["Shot Type"]}
                                </td>
                                <td className="px-3 py-3">{row.Action}</td>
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

                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-5">
                      <h2 className="font-semibold text-slate-900">
                        Export Match Report
                      </h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Download the selected goalkeeper's report in your
                        preferred format.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={exportPDF}
                        disabled={!canExport}
                        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FileText size={18} />
                        Download PDF
                      </button>

                      <button
                        type="button"
                        onClick={exportExcel}
                        disabled={!canExport}
                        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FileSpreadsheet size={18} />
                        Download Excel
                      </button>

                      <button
                        type="button"
                        onClick={exportCSV}
                        disabled={!canExport}
                        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Download size={18} />
                        Download CSV
                      </button>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-slate-500">
                      PDF contains the complete report. Excel contains
                      separate sheets for match information, summary, shot
                      analysis, fastbreak passes, and events. CSV contains
                      the detailed scouting event log.
                    </p>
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

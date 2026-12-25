
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeftRight,
  Download,
  FileSpreadsheet,
} from "lucide-react";

import { db } from "../../db/database";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../../types/scouting";

import PageHeader from "../ui/PageHeader";
import MatchSelector from "../comparison/MatchSelector";
import PerformanceOverview from "../comparison/PerformanceOverview";
import ShotComparisonCharts from "../comparison/ShotComparisonCharts";
import ShotTypeDetails from "../comparison/ShotTypeDetails";
import FastbreakComparison from "../comparison/FastbreakComparison";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

const shotTypes = ["9m", "7m", "6m", "Wing"] as const;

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

  const savePercentage =
    totalShots > 0 ? (saves / totalShots) * 100 : 0;

  const shotStatistics = shotTypes.map((type) => {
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
    };
  });

  const fastbreakEvents = events.filter(
    (event) => event.shotType === "Fastbreak Pass"
  );

  return {
    saves,
    goals,
    totalShots,
    points,
    positiveEvents,
    overallSuccessRate,
    savePercentage,
    shotStatistics,
    totalEvents: events.length,
    fastbreakTotal: fastbreakEvents.length,
    successfulPasses: fastbreakEvents.filter(
      (event) => event.action === "Player Scores"
    ).length,
    unsuccessfulPasses: fastbreakEvents.filter(
      (event) =>
        event.action === "Miss Pass" ||
        event.action === "Player Doesn't Score"
    ).length,
  };
}

export default function MatchComparisonPage() {
  const [matches, setMatches] = useState<Match[]>([]);

  const [matchAId, setMatchAId] = useState("");
  const [matchBId, setMatchBId] = useState("");

  const [goalkeepersA, setGoalkeepersA] = useState<Goalkeeper[]>([]);
  const [goalkeepersB, setGoalkeepersB] = useState<Goalkeeper[]>([]);

  const [keeperAId, setKeeperAId] = useState("");
  const [keeperBId, setKeeperBId] = useState("");

  const [eventsA, setEventsA] = useState<ScoutingEvent[]>([]);
  const [eventsB, setEventsB] = useState<ScoutingEvent[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Load all saved matches.
  useEffect(() => {
    let cancelled = false;

    async function loadMatches() {
      try {
        setIsLoading(true);

        const savedMatches = await db.matches
          .orderBy("createdAt")
          .reverse()
          .toArray();

        if (cancelled) return;

        setMatches(savedMatches);

        if (savedMatches.length > 0) {
          setMatchAId(String(savedMatches[0].id));

          setMatchBId(
            String(savedMatches[1]?.id ?? savedMatches[0].id)
          );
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

  // Load goalkeepers for Match A.
  useEffect(() => {
    let cancelled = false;

    setGoalkeepersA([]);
    setKeeperAId("");
    setEventsA([]);

    if (!matchAId) return;

    async function loadGoalkeepers() {
      try {
        const savedGoalkeepers = await db.goalkeepers
          .where("matchId")
          .equals(Number(matchAId))
          .toArray();

        if (cancelled) return;

        setGoalkeepersA(savedGoalkeepers);

        if (savedGoalkeepers.length > 0) {
          setKeeperAId(String(savedGoalkeepers[0].id));
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match A goalkeepers.");
        }
      }
    }

    loadGoalkeepers();

    return () => {
      cancelled = true;
    };
  }, [matchAId]);

  // Load goalkeepers for Match B.
  useEffect(() => {
    let cancelled = false;

    setGoalkeepersB([]);
    setKeeperBId("");
    setEventsB([]);

    if (!matchBId) return;

    async function loadGoalkeepers() {
      try {
        const savedGoalkeepers = await db.goalkeepers
          .where("matchId")
          .equals(Number(matchBId))
          .toArray();

        if (cancelled) return;

        setGoalkeepersB(savedGoalkeepers);

        if (savedGoalkeepers.length > 0) {
          setKeeperBId(String(savedGoalkeepers[0].id));
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match B goalkeepers.");
        }
      }
    }

    loadGoalkeepers();

    return () => {
      cancelled = true;
    };
  }, [matchBId]);

  // Load scouting events for Match A goalkeeper.
  useEffect(() => {
    let cancelled = false;

    setEventsA([]);

    if (!matchAId || !keeperAId) return;

    async function loadEvents() {
      try {
        const savedEvents = await db.events
          .where("matchId")
          .equals(Number(matchAId))
          .and(
            (event) => event.goalkeeperId === Number(keeperAId)
          )
          .toArray();

        if (!cancelled) {
          setEventsA(savedEvents);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match A events.");
        }
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [matchAId, keeperAId]);

  // Load scouting events for Match B goalkeeper.
  useEffect(() => {
    let cancelled = false;

    setEventsB([]);

    if (!matchBId || !keeperBId) return;

    async function loadEvents() {
      try {
        const savedEvents = await db.events
          .where("matchId")
          .equals(Number(matchBId))
          .and(
            (event) => event.goalkeeperId === Number(keeperBId)
          )
          .toArray();

        if (!cancelled) {
          setEventsB(savedEvents);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match B events.");
        }
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [matchBId, keeperBId]);

  const statisticsA = calculateStatistics(eventsA);
  const statisticsB = calculateStatistics(eventsB);

  const chartData = shotTypes.map((type) => {
    const itemA = statisticsA.shotStatistics.find(
      (item) => item.type === type
    );

    const itemB = statisticsB.shotStatistics.find(
      (item) => item.type === type
    );

    return {
      type,
      matchASaves: itemA?.saves ?? 0,
      matchBSaves: itemB?.saves ?? 0,
      matchAGoals: itemA?.goals ?? 0,
      matchBGoals: itemB?.goals ?? 0,
    };
  });

  const selectedMatchA = matches.find(
    (match) => String(match.id) === matchAId
  );

  const selectedMatchB = matches.find(
    (match) => String(match.id) === matchBId
  );

  const selectedKeeperA = goalkeepersA.find(
    (keeper) => String(keeper.id) === keeperAId
  );

  const selectedKeeperB = goalkeepersB.find(
    (keeper) => String(keeper.id) === keeperBId
  );

  const hasBothGoalkeepers =
    Boolean(selectedKeeperA && selectedKeeperB);

  const safeFileName = (value: string) =>
    value.replace(/[<>:"/\\|?*]+/g, "-").trim();

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  const getReportFileName = () => {
    const matchAName = selectedMatchA?.matchName ?? "Match-A";
    const matchBName = selectedMatchB?.matchName ?? "Match-B";

    return safeFileName(`COURTSIDE-${matchAName}-vs-${matchBName}`);
  };

  const exportPDF = () => {
    if (
      !selectedMatchA ||
      !selectedMatchB ||
      !selectedKeeperA ||
      !selectedKeeperB
    ) {
      return;
    }

    const doc = new jsPDF();
    const getLastTableY = () =>
      (doc as jsPDF & { lastAutoTable?: { finalY: number } })
        .lastAutoTable?.finalY ?? 40;

    doc.setFontSize(20);
    doc.text("COURTSIDE", 14, 18);
    doc.setFontSize(14);
    doc.text("Goalkeeper Match Comparison", 14, 28);
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);

    autoTable(doc, {
      startY: 42,
      head: [["Information", "Match A", "Match B"]],
      body: [
        ["Match", selectedMatchA.matchName, selectedMatchB.matchName],
        ["Competition", selectedMatchA.competition, selectedMatchB.competition],
        ["Date", selectedMatchA.matchDate, selectedMatchB.matchDate],
        ["Home Team", selectedMatchA.homeTeam, selectedMatchB.homeTeam],
        ["Away Team", selectedMatchA.awayTeam, selectedMatchB.awayTeam],
        ["Venue", selectedMatchA.venue, selectedMatchB.venue],
        ["Goalkeeper", selectedKeeperA.name, selectedKeeperB.name],
        ["Jersey Number", selectedKeeperA.jerseyNumber, selectedKeeperB.jerseyNumber],
      ],
      theme: "grid",
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 8 },
    });

    autoTable(doc, {
      startY: getLastTableY() + 8,
      head: [["Performance", "Match A", "Match B"]],
      body: [
        ["Total Events", statisticsA.totalEvents, statisticsB.totalEvents],
        ["Overall Success Rate", `${statisticsA.overallSuccessRate.toFixed(1)}%`, `${statisticsB.overallSuccessRate.toFixed(1)}%`],
        ["Total Shots", statisticsA.totalShots, statisticsB.totalShots],
        ["Saves", statisticsA.saves, statisticsB.saves],
        ["Goals Conceded", statisticsA.goals, statisticsB.goals],
        ["Save Percentage", `${statisticsA.savePercentage.toFixed(1)}%`, `${statisticsB.savePercentage.toFixed(1)}%`],
        ["Keeper Score", statisticsA.points, statisticsB.points],
      ],
      theme: "grid",
      headStyles: { fillColor: [15, 23, 42] },
      styles: { fontSize: 8 },
    });

    autoTable(doc, {
      startY: getLastTableY() + 8,
      head: [["Shot Type", "A Saves", "A Goals", "A Attempts", "A Save %", "B Saves", "B Goals", "B Attempts", "B Save %"]],
      body: shotTypes.map((type) => {
        const a = statisticsA.shotStatistics.find((item) => item.type === type);
        const b = statisticsB.shotStatistics.find((item) => item.type === type);

        return [
          type,
          a?.saves ?? 0,
          a?.goals ?? 0,
          a?.attempts ?? 0,
          `${(a?.savePercentage ?? 0).toFixed(1)}%`,
          b?.saves ?? 0,
          b?.goals ?? 0,
          b?.attempts ?? 0,
          `${(b?.savePercentage ?? 0).toFixed(1)}%`,
        ];
      }),
      theme: "grid",
      headStyles: { fillColor: [71, 85, 105] },
      styles: { fontSize: 7 },
    });

    autoTable(doc, {
      startY: getLastTableY() + 8,
      head: [["Fastbreak Passes", "Match A", "Match B"]],
      body: [
        ["Total Passes", statisticsA.fastbreakTotal, statisticsB.fastbreakTotal],
        ["Player Scored", statisticsA.successfulPasses, statisticsB.successfulPasses],
        ["Unsuccessful Outcomes", statisticsA.unsuccessfulPasses, statisticsB.unsuccessfulPasses],
      ],
      theme: "grid",
      headStyles: { fillColor: [5, 150, 105] },
      styles: { fontSize: 8 },
    });

    const eventRows = (events: ScoutingEvent[]) =>
      events
        .slice()
        .sort((a, b) => a.half - b.half || a.time - b.time)
        .map((event, index) => [
          index + 1,
          event.half,
          formatTime(event.time),
          event.shotType,
          event.action,
          event.points,
        ]);

    autoTable(doc, {
      startY: getLastTableY() + 8,
      head: [["No.", "Half", "Time", "Shot Type", "Action", "Points"]],
      body: eventRows(eventsA),
      didDrawPage: () => {
        doc.setFontSize(8);
        doc.text("Match A - Scouting Events", 14, 12);
      },
      theme: "grid",
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 7 },
    });

    autoTable(doc, {
      startY: getLastTableY() + 8,
      head: [["No.", "Half", "Time", "Shot Type", "Action", "Points"]],
      body: eventRows(eventsB),
      didDrawPage: () => {
        doc.setFontSize(8);
        doc.text("Match B - Scouting Events", 14, 12);
      },
      theme: "grid",
      headStyles: { fillColor: [139, 92, 246] },
      styles: { fontSize: 7 },
    });

    doc.save(`${getReportFileName()}.pdf`);
  };

  const exportExcel = () => {
    if (
      !selectedMatchA ||
      !selectedMatchB ||
      !selectedKeeperA ||
      !selectedKeeperB
    ) {
      return;
    }

    const workbook = XLSX.utils.book_new();

    const matchInfo = [
      ["Information", "Match A", "Match B"],
      ["Match", selectedMatchA.matchName, selectedMatchB.matchName],
      ["Competition", selectedMatchA.competition, selectedMatchB.competition],
      ["Date", selectedMatchA.matchDate, selectedMatchB.matchDate],
      ["Home Team", selectedMatchA.homeTeam, selectedMatchB.homeTeam],
      ["Away Team", selectedMatchA.awayTeam, selectedMatchB.awayTeam],
      ["Venue", selectedMatchA.venue, selectedMatchB.venue],
      ["Goalkeeper", selectedKeeperA.name, selectedKeeperB.name],
      ["Jersey Number", selectedKeeperA.jerseyNumber, selectedKeeperB.jerseyNumber],
    ];

    const summary = [
      ["Performance", "Match A", "Match B"],
      ["Total Events", statisticsA.totalEvents, statisticsB.totalEvents],
      ["Overall Success Rate", `${statisticsA.overallSuccessRate.toFixed(1)}%`, `${statisticsB.overallSuccessRate.toFixed(1)}%`],
      ["Total Shots", statisticsA.totalShots, statisticsB.totalShots],
      ["Saves", statisticsA.saves, statisticsB.saves],
      ["Goals Conceded", statisticsA.goals, statisticsB.goals],
      ["Save Percentage", `${statisticsA.savePercentage.toFixed(1)}%`, `${statisticsB.savePercentage.toFixed(1)}%`],
      ["Keeper Score", statisticsA.points, statisticsB.points],
    ];

    const shotAnalysis = [
      ["Shot Type", "A Saves", "A Goals", "A Attempts", "A Save %", "B Saves", "B Goals", "B Attempts", "B Save %"],
      ...shotTypes.map((type) => {
        const a = statisticsA.shotStatistics.find((item) => item.type === type);
        const b = statisticsB.shotStatistics.find((item) => item.type === type);

        return [
          type,
          a?.saves ?? 0,
          a?.goals ?? 0,
          a?.attempts ?? 0,
          `${(a?.savePercentage ?? 0).toFixed(1)}%`,
          b?.saves ?? 0,
          b?.goals ?? 0,
          b?.attempts ?? 0,
          `${(b?.savePercentage ?? 0).toFixed(1)}%`,
        ];
      }),
    ];

    const fastbreak = [
      ["Fastbreak Passes", "Match A", "Match B"],
      ["Total Passes", statisticsA.fastbreakTotal, statisticsB.fastbreakTotal],
      ["Player Scored", statisticsA.successfulPasses, statisticsB.successfulPasses],
      ["Unsuccessful Outcomes", statisticsA.unsuccessfulPasses, statisticsB.unsuccessfulPasses],
    ];

    const eventsToRows = (events: ScoutingEvent[]) => [
      ["No.", "Half", "Time", "Shot Type", "Action", "Points"],
      ...events
        .slice()
        .sort((a, b) => a.half - b.half || a.time - b.time)
        .map((event, index) => [
          index + 1,
          event.half,
          formatTime(event.time),
          event.shotType,
          event.action,
          event.points,
        ]),
    ];

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(matchInfo), "Match Info");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(summary), "Summary");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(shotAnalysis), "Shot Analysis");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(fastbreak), "Fastbreak");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(eventsToRows(eventsA)), "Match A Events");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(eventsToRows(eventsB)), "Match B Events");

    XLSX.writeFile(workbook, `${getReportFileName()}.xlsx`);
  };


  return (
    <div className="space-y-6">
      <PageHeader
        title="Match Comparison"
        description="Compare goalkeeper performance across two matches."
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
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Activity size={22} />
          </div>
          <h2 className="mt-4 font-semibold text-slate-900">
            No matches to compare yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            Create a match and record scouting events before comparing
            goalkeeper performance.
          </p>
        </div>
      ) : (
        <>
          <section aria-label="Choose matches to compare">
            <div className="mb-3 flex items-center gap-2">
              <ArrowLeftRight size={17} className="text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-700">
                Choose performances
              </h2>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <MatchSelector
                side="A"
                matches={matches}
                matchId={matchAId}
                setMatchId={setMatchAId}
                goalkeeperId={keeperAId}
                setGoalkeeperId={setKeeperAId}
                goalkeepers={goalkeepersA}
                selectedMatch={selectedMatchA}
                accent="blue"
              />
              <MatchSelector
                side="B"
                matches={matches}
                matchId={matchBId}
                setMatchId={setMatchBId}
                goalkeeperId={keeperBId}
                setGoalkeeperId={setKeeperBId}
                goalkeepers={goalkeepersB}
                selectedMatch={selectedMatchB}
                accent="violet"
              />
            </div>
          </section>

          {hasBothGoalkeepers ? (
            <>
              <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div>
                  <h2 className="font-semibold text-slate-900">Export Comparison</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Download the currently selected goalkeeper comparison.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={exportPDF}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Download size={16} />
                    Export PDF
                  </button>

                  <button
                    type="button"
                    onClick={exportExcel}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <FileSpreadsheet size={16} />
                    Export Excel
                  </button>
                </div>
              </section>

              <PerformanceOverview
                statisticsA={statisticsA}
                statisticsB={statisticsB}
              />

              <ShotComparisonCharts chartData={chartData} />

              <ShotTypeDetails
                shotStatisticsA={statisticsA.shotStatistics}
                shotStatisticsB={statisticsB.shotStatistics}
              />

              <FastbreakComparison
                statisticsA={statisticsA}
                statisticsB={statisticsB}
              />
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <p className="font-medium text-slate-700">
                Choose a goalkeeper for each match
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Both selected matches need a registered goalkeeper to show
                the comparison.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

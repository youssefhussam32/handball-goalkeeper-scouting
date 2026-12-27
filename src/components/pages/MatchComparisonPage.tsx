
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeftRight,
  Download,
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
import { useLanguage } from "../../i18n/LanguageContext";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const shotTypes = ["9m", "7m", "6m", "Wing"] as const;
const COMPARISON_SELECTION_KEY = "handball-scouting-match-comparison";

type ComparisonSelection = {
  matchAId: string;
  matchBId: string;
  keeperAId: string;
  keeperBId: string;
};

const loadComparisonSelection = (): ComparisonSelection => {
  try {
    const saved = localStorage.getItem(COMPARISON_SELECTION_KEY);

    if (!saved) {
      return {
        matchAId: "",
        matchBId: "",
        keeperAId: "",
        keeperBId: "",
      };
    }

    const parsed = JSON.parse(saved) as Partial<ComparisonSelection>;

    return {
      matchAId: typeof parsed.matchAId === "string" ? parsed.matchAId : "",
      matchBId: typeof parsed.matchBId === "string" ? parsed.matchBId : "",
      keeperAId: typeof parsed.keeperAId === "string" ? parsed.keeperAId : "",
      keeperBId: typeof parsed.keeperBId === "string" ? parsed.keeperBId : "",
    };
  } catch {
    return {
      matchAId: "",
      matchBId: "",
      keeperAId: "",
      keeperBId: "",
    };
  }
};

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
  const goalkeeperShotEvents = events.filter(
    (event) => event.shotType === "Goalkeeper Shot"
  );
  const goalkeeperGoals = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Scores"
  ).length;
  const goalkeeperMisses = goalkeeperShotEvents.filter(
    (event) => event.action === "Goalkeeper Misses"
  ).length;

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
    goalkeeperShotAttempts: goalkeeperShotEvents.length,
    goalkeeperGoals,
    goalkeeperMisses,
    goalkeeperShotSuccessRate:
      goalkeeperShotEvents.length > 0
        ? (goalkeeperGoals / goalkeeperShotEvents.length) * 100
        : 0,
  };
}

export default function MatchComparisonPage() {
  const { t } = useLanguage();
  const [initialSelection] = useState(loadComparisonSelection);
  const [matches, setMatches] = useState<Match[]>([]);

  const [matchAId, setMatchAId] = useState(initialSelection.matchAId);
  const [matchBId, setMatchBId] = useState(initialSelection.matchBId);

  const [goalkeepersA, setGoalkeepersA] = useState<Goalkeeper[]>([]);
  const [goalkeepersB, setGoalkeepersB] = useState<Goalkeeper[]>([]);

  const [keeperAId, setKeeperAId] = useState(initialSelection.keeperAId);
  const [keeperBId, setKeeperBId] = useState(initialSelection.keeperBId);

  const [eventsA, setEventsA] = useState<ScoutingEvent[]>([]);
  const [eventsB, setEventsB] = useState<ScoutingEvent[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        COMPARISON_SELECTION_KEY,
        JSON.stringify({ matchAId, matchBId, keeperAId, keeperBId })
      );
    } catch (err) {
      console.error("Could not save match comparison selection:", err);
    }
  }, [keeperAId, keeperBId, matchAId, matchBId]);

  const handleMatchAChange = (matchId: string) => {
    setMatchAId(matchId);
    setKeeperAId("");
  };

  const handleMatchBChange = (matchId: string) => {
    setMatchBId(matchId);
    setKeeperBId("");
  };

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

        const firstMatchId =
          savedMatches[0]?.id === undefined
            ? ""
            : String(savedMatches[0].id);
        const secondMatchId =
          savedMatches[1]?.id === undefined
            ? firstMatchId
            : String(savedMatches[1].id);

        if (!savedMatches.some((match) => String(match.id) === matchAId)) {
          setMatchAId(firstMatchId);
          setKeeperAId("");
        }

        if (!savedMatches.some((match) => String(match.id) === matchBId)) {
          setMatchBId(secondMatchId);
          setKeeperBId("");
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

        const savedSelection = loadComparisonSelection();
        const preferredKeeperId =
          savedSelection.matchAId === matchAId
            ? savedSelection.keeperAId
            : "";
        const selectedKeeper = savedGoalkeepers.find(
          (keeper) => String(keeper.id) === preferredKeeperId
        );
        const firstKeeper = savedGoalkeepers[0];
        const keeperId = selectedKeeper?.id ?? firstKeeper?.id;

        if (keeperId !== undefined) {
          setKeeperAId(String(keeperId));
        } else {
          setKeeperAId("");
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

        const savedSelection = loadComparisonSelection();
        const preferredKeeperId =
          savedSelection.matchBId === matchBId
            ? savedSelection.keeperBId
            : "";
        const selectedKeeper = savedGoalkeepers.find(
          (keeper) => String(keeper.id) === preferredKeeperId
        );
        const firstKeeper = savedGoalkeepers[0];
        const keeperId = selectedKeeper?.id ?? firstKeeper?.id;

        if (keeperId !== undefined) {
          setKeeperBId(String(keeperId));
        } else {
          setKeeperBId("");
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

  // Export comparison as PDF.

  // Export comparison as PDF.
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

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    const headStyles = {
      fillColor: [37, 99, 235] as [number, number, number],
      textColor: 255,
      fontStyle: "bold" as const,
    };

    const tableStyles = {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      overflow: "linebreak" as const,
    };

    const writeHeading = (title: string) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text(title, 14, 22);
    };

    const eventRows = (events: ScoutingEvent[]) =>
      events
        .slice()
        .sort((a, b) => a.period - b.period || a.time - b.time)
        .map((event, index) => [
          index + 1,
          event.period,
          formatTime(event.time),
          event.shotType,
          event.action,
          event.points,
        ]);

    // PAGE 1: MATCH INFORMATION
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(30, 64, 175);
    doc.text("Goalkeeper Match Comparison", 14, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Generated: ${new Date().toLocaleString("en-US")}`,
      14,
      25
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59);
    doc.text("Match Information", 14, 35);

    autoTable(doc, {
      startY: 40,
      margin: { top: 40, left: 14, right: 14, bottom: 18 },
      head: [["Information", "Match A", "Match B"]],
      body: [
        ["Match", selectedMatchA.matchName, selectedMatchB.matchName],
        ["Competition", selectedMatchA.competition || "-", selectedMatchB.competition || "-"],
        ["Date", selectedMatchA.matchDate, selectedMatchB.matchDate],
        ["Home Team", selectedMatchA.homeTeam, selectedMatchB.homeTeam],
        ["Away Team", selectedMatchA.awayTeam, selectedMatchB.awayTeam],
        ["Venue", selectedMatchA.venue || "-", selectedMatchB.venue || "-"],
        ["Goalkeeper", selectedKeeperA.name, selectedKeeperB.name],
        ["Jersey Number", selectedKeeperA.jerseyNumber, selectedKeeperB.jerseyNumber],
      ],
      theme: "grid",
      headStyles,
      styles: tableStyles,
    });

    // PAGE 2: PERFORMANCE SUMMARY
    doc.addPage();
    writeHeading("Performance Summary");

    autoTable(doc, {
      startY: 30,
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
      headStyles: {
        ...headStyles,
        fillColor: [15, 23, 42],
      },
      styles: tableStyles,
    });

    // PAGE 3: SHOT TYPE ANALYSIS
    doc.addPage();
    writeHeading("Shot Type Analysis");

    autoTable(doc, {
      startY: 30,
      head: [[
        "Shot Type",
        "A Saves",
        "A Goals",
        "A Attempts",
        "A Save %",
        "B Saves",
        "B Goals",
        "B Attempts",
        "B Save %",
      ]],
      body: shotTypes.map((type) => {
        const a = statisticsA.shotStatistics.find(
          (item) => item.type === type
        );

        const b = statisticsB.shotStatistics.find(
          (item) => item.type === type
        );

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
      headStyles: {
        ...headStyles,
        fillColor: [71, 85, 105],
      },
      styles: {
        ...tableStyles,
        fontSize: 7,
        cellPadding: 2.5,
      },
    });

    // PAGE 4: FASTBREAK PASS ANALYSIS
    doc.addPage();
    writeHeading("Fastbreak Pass Analysis");

    autoTable(doc, {
      startY: 30,
      head: [["Fastbreak Passes", "Match A", "Match B"]],
      body: [
        ["Total Passes", statisticsA.fastbreakTotal, statisticsB.fastbreakTotal],
        ["Player Scored", statisticsA.successfulPasses, statisticsB.successfulPasses],
        ["Unsuccessful Outcomes", statisticsA.unsuccessfulPasses, statisticsB.unsuccessfulPasses],
      ],
      theme: "grid",
      headStyles: {
        ...headStyles,
        fillColor: [5, 150, 105],
      },
      styles: tableStyles,
    });

    // PAGE 5: GOALKEEPER SHOT ANALYSIS
    doc.addPage();
    writeHeading("Goalkeeper Shot Analysis");

    autoTable(doc, {
      startY: 30,
      head: [["Goalkeeper Shots", "Match A", "Match B"]],
      body: [
        [
          "Attempts",
          statisticsA.goalkeeperShotAttempts,
          statisticsB.goalkeeperShotAttempts,
        ],
        ["Goals Scored", statisticsA.goalkeeperGoals, statisticsB.goalkeeperGoals],
        [
          "Shots Missed",
          statisticsA.goalkeeperMisses,
          statisticsB.goalkeeperMisses,
        ],
        [
          "Success Rate",
          `${statisticsA.goalkeeperShotSuccessRate.toFixed(1)}%`,
          `${statisticsB.goalkeeperShotSuccessRate.toFixed(1)}%`,
        ],
      ],
      theme: "grid",
      headStyles: {
        ...headStyles,
        fillColor: [5, 150, 105],
      },
      styles: tableStyles,
    });

    // PAGE 6: MATCH A SCOUTING EVENTS
    doc.addPage();
    writeHeading("Match A - Scouting Events");

    autoTable(doc, {
      startY: 30,
      margin: { top: 30, left: 14, right: 14, bottom: 18 },
      head: [["No.", "Period", "Time", "Shot Type", "Action", "Points"]],
      body: eventRows(eventsA),
      theme: "grid",
      headStyles: {
        ...headStyles,
        fillColor: [37, 99, 235],
      },
      styles: {
        ...tableStyles,
        fontSize: 7,
        cellPadding: 2.5,
      },
      showHead: "everyPage",
      rowPageBreak: "avoid",
    });

    // PAGE 7: MATCH B SCOUTING EVENTS
    doc.addPage();
    writeHeading("Match B - Scouting Events");

    autoTable(doc, {
      startY: 30,
      margin: { top: 30, left: 14, right: 14, bottom: 18 },
      head: [["No.", "Period", "Time", "Shot Type", "Action", "Points"]],
      body: eventRows(eventsB),
      theme: "grid",
      headStyles: {
        ...headStyles,
        fillColor: [139, 92, 246],
      },
      styles: {
        ...tableStyles,
        fontSize: 7,
        cellPadding: 2.5,
      },
      showHead: "everyPage",
      rowPageBreak: "avoid",
    });

    // PAGE NUMBER ON EVERY PAGE
    const totalPages = doc.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);

      doc.text(
        `Page ${page} of ${totalPages}`,
        pageWidth - 14,
        pageHeight - 8,
        { align: "right" }
      );
    }

    doc.save(`${getReportFileName()}.pdf`);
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
          {t(error)}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          {t("Loading saved matches...")}
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Activity size={22} />
          </div>
          <h2 className="mt-4 font-semibold text-slate-900">
            {t("No matches to compare yet")}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            {t("Create a match and record scouting events before comparing goalkeeper performance.")}
          </p>
        </div>
      ) : (
        <>
          <section aria-label={t("Choose matches to compare")}>
            <div className="mb-3 flex items-center gap-2">
              <ArrowLeftRight size={17} className="text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-700">
                {t("Choose performances")}
              </h2>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <MatchSelector
                side="A"
                matches={matches}
                matchId={matchAId}
                setMatchId={handleMatchAChange}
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
                setMatchId={handleMatchBChange}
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
                  <h2 className="font-semibold text-slate-900">
                    {t("Export Comparison")}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {t("Download the currently selected goalkeeper comparison.")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={exportPDF}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Download size={16} />
                  {t("Export PDF")}
                </button>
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
                {t("Choose a goalkeeper for each match")}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {t("Both selected matches need a registered goalkeeper to show the comparison.")}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

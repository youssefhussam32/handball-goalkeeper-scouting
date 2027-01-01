
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../types/scouting";

import type { ComparisonStatistics } from "./comparisonStatistics";
import { shotTypes, difficulties } from "./comparisonStatistics";

interface ExportComparisonPDFParams {
  selectedMatchA?: Match;
  selectedMatchB?: Match;
  selectedKeeperA?: Goalkeeper;
  selectedKeeperB?: Goalkeeper;
  statisticsA: ComparisonStatistics;
  statisticsB: ComparisonStatistics;
  eventsA: ScoutingEvent[];
  eventsB: ScoutingEvent[];
}

function safeFileName(value: string) {
  return value.replace(/[<>:"/\\|?*]+/g, "-").trim();
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

export function exportComparisonPDF({
  selectedMatchA,
  selectedMatchB,
  selectedKeeperA,
  selectedKeeperB,
  statisticsA,
  statisticsB,
  eventsA,
  eventsB,
}: ExportComparisonPDFParams) {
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
      [
        "Competition",
        selectedMatchA.competition || "-",
        selectedMatchB.competition || "-",
      ],
      ["Date", selectedMatchA.matchDate, selectedMatchB.matchDate],
      ["Home Team", selectedMatchA.homeTeam, selectedMatchB.homeTeam],
      ["Away Team", selectedMatchA.awayTeam, selectedMatchB.awayTeam],
      [
        "Venue",
        selectedMatchA.venue || "-",
        selectedMatchB.venue || "-",
      ],
      ["Goalkeeper", selectedKeeperA.name, selectedKeeperB.name],
      [
        "Jersey Number",
        selectedKeeperA.jerseyNumber,
        selectedKeeperB.jerseyNumber,
      ],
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
      [
        "Overall Success Rate",
        `${statisticsA.overallSuccessRate.toFixed(1)}%`,
        `${statisticsB.overallSuccessRate.toFixed(1)}%`,
      ],
      ["Total Shots", statisticsA.totalShots, statisticsB.totalShots],
      ["Saves", statisticsA.saves, statisticsB.saves],
      ["Goals Conceded", statisticsA.goals, statisticsB.goals],
      [
        "Save Percentage",
        `${statisticsA.savePercentage.toFixed(1)}%`,
        `${statisticsB.savePercentage.toFixed(1)}%`,
      ],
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
      [
        "Total Passes",
        statisticsA.fastbreakTotal,
        statisticsB.fastbreakTotal,
      ],
      [
        "Player Scored",
        statisticsA.successfulPasses,
        statisticsB.successfulPasses,
      ],
      [
        "Unsuccessful Outcomes",
        statisticsA.unsuccessfulPasses,
        statisticsB.unsuccessfulPasses,
      ],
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
      [
        "Goals Scored",
        statisticsA.goalkeeperGoals,
        statisticsB.goalkeeperGoals,
      ],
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

  // PAGE 6: SHOT DIFFICULTY ANALYSIS

  doc.addPage();
  writeHeading("Shot Difficulty Analysis");

  autoTable(doc, {
    startY: 30,
    head: [[
      "Difficulty",
      "Match",
      "Attempts",
      "Saves",
      "Goals",
      "Save %",
      "Points",
    ]],
    body: difficulties.flatMap((difficulty) => {
      const a = statisticsA.difficultyStatistics.find(
        (item) => item.difficulty === difficulty
      );

      const b = statisticsB.difficultyStatistics.find(
        (item) => item.difficulty === difficulty
      );

      return [
        [
          difficulty,
          "Match A",
          a?.attempts ?? 0,
          a?.saves ?? 0,
          a?.goals ?? 0,
          `${(a?.savePercentage ?? 0).toFixed(1)}%`,
          a?.points ?? 0,
        ],
        [
          difficulty,
          "Match B",
          b?.attempts ?? 0,
          b?.saves ?? 0,
          b?.goals ?? 0,
          `${(b?.savePercentage ?? 0).toFixed(1)}%`,
          b?.points ?? 0,
        ],
      ];
    }),
    theme: "grid",
    headStyles: {
      ...headStyles,
      fillColor: [124, 58, 237],
    },
    styles: {
      ...tableStyles,
      fontSize: 8,
      cellPadding: 3,
    },
  });

  // PAGE 7: MATCH A SCOUTING EVENTS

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

  // PAGE 8: MATCH B SCOUTING EVENTS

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

  const matchAName = selectedMatchA.matchName || "Match-A";
  const matchBName = selectedMatchB.matchName || "Match-B";

  const fileName = safeFileName(
    `COURTSIDE-${matchAName}-vs-${matchBName}`
  );

  doc.save(`${fileName}.pdf`);
}

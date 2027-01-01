
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
  ShotDifficulty,
} from "../types/scouting";

interface MatchReportStatistics {
  saves: number;
  goals: number;
  totalShots: number;
  points: number;
  overallSuccessRate: number;
  savePercentage: number;
  totalEvents: number;

  shotStatistics: {
    type: string;
    saves: number;
    goals: number;
    attempts: number;
    savePercentage: number;
    points: number;
  }[];

  difficultyStatistics: {
    difficulty: ShotDifficulty;
    attempts: number;
    saves: number;
    goals: number;
    points: number;
    savePercentage: number;
  }[];

  shotOutCount: number;
  shotOutPoints: number;

  fastbreakTotal: number;
  successfulPasses: number;
  playerDoesNotScore: number;
  missedPasses: number;
  fastbreakPoints: number;

  goalkeeperShotEvents: number;
  goalkeeperGoals: number;
  goalkeeperMisses: number;
  goalkeeperShotPoints: number;
  goalkeeperShotSuccessRate: number;
}

interface ExportMatchReportPdfParams {
  selectedMatch: Match;
  selectedGoalkeeper: Goalkeeper;
  statistics: MatchReportStatistics;
  events: ScoutingEvent[];
  fileName: string;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

export function exportMatchReportPdf({
  selectedMatch,
  selectedGoalkeeper,
  statistics,
  events,
  fileName,
}: ExportMatchReportPdfParams) {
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

    const writeHeading = (title: string) => {
      doc.setFont(fontName, "bold");
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text(title, 14, 22);
    };

    // PAGE 1: MATCH INFORMATION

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

    // PAGE 2: PERFORMANCE SUMMARY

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
        ["Shot Out / Crossbar", String(statistics.shotOutCount)],
        [
          "Shot Out / Crossbar Points",
          `+${statistics.shotOutPoints.toFixed(1)}`,
        ],
        ["Total Scouting Events", String(statistics.totalEvents)],
      ],
      theme: "striped",
      headStyles,
      styles: tableStyles,
    });

    // PAGE 3: SHOT TYPE ANALYSIS

    doc.addPage();

    writeHeading("Shot Type Analysis");

    const shotTypeRows = statistics.shotStatistics.map((item) => [
      item.type,
      String(item.saves),
      String(item.goals),
      String(item.attempts),
      `${item.savePercentage.toFixed(1)}%`,
      String(item.points),
    ]);

    // Add Shot Out / Crossbar inside the same table.
    shotTypeRows.push([
      "Shot Out / Crossbar",
      "-",
      "-",
      String(statistics.shotOutCount),
      "-",
      `+${statistics.shotOutPoints.toFixed(1)}`,
    ]);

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
      body: shotTypeRows,
      theme: "grid",
      headStyles,
      styles: {
        ...tableStyles,
        fontSize: 8,
      },
    });

    // PAGE 4: FASTBREAK PASS ANALYSIS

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

    // PAGE 5: GOALKEEPER SHOT ANALYSIS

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

    // PAGE 6: DIFFICULTY ANALYSIS

    doc.addPage();

    writeHeading("Shot Difficulty Analysis");

    doc.setFont(fontName, "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);

    doc.text(
      "Goalkeeper performance against Easy, Medium, and Hard defensive shots.",
      14,
      30
    );

    autoTable(doc, {
      startY: 38,
      head: [[
        "Difficulty",
        "Attempts",
        "Saves",
        "Goals",
        "Save %",
        "Points",
      ]],
      body: statistics.difficultyStatistics.map((item) => [
        item.difficulty,
        String(item.attempts),
        String(item.saves),
        String(item.goals),
        `${item.savePercentage.toFixed(1)}%`,
        String(item.points),
      ]),
      theme: "grid",
      headStyles,
      styles: {
        ...tableStyles,
        fontSize: 9,
      },
    });

    // PAGE 7: DETAILED SCOUTING EVENTS

    doc.addPage();

    writeHeading("Detailed Scouting Events");

    const eventRows = events.map((event, index) => [
      String(index + 1),
      String(event.period),
      formatTime(event.time),
      event.shotType,
      event.action,
      String(event.points),
    ]);

    autoTable(doc, {
      startY: 30,
      head: [[
        "No.",
        "Period",
        "Time",
        "Shot Type",
        "Action",
        "Points",
      ]],
      body: eventRows,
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

    // FOOTER ON EVERY PAGE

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

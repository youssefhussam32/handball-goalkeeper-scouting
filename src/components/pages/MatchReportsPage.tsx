
import { useEffect, useMemo, useState } from "react";
import { FileText } from "lucide-react";

import { db } from "../../db/database";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../../types/scouting";

import PageHeader from "../ui/PageHeader";
import { useScouting } from "../scouting/ScoutingContext";
import { useLanguage } from "../../i18n/LanguageContext";

import { calculateMatchReportStatistics } from "../../utils/matchReportStatistics";
import { exportMatchReportPdf } from "../../utils/matchReportPdf";

import MatchReportOverview from "../match-reports/MatchReportOverview";
import MatchReportShotAnalysis from "../match-reports/MatchReportShotAnalysis";
import MatchReportDifficulty from "../match-reports/MatchReportDifficulty";
import MatchReportFastbreak from "../match-reports/MatchReportFastbreak";
import MatchReportGoalkeeperShots from "../match-reports/MatchReportGoalkeeperShots";
import MatchReportEventLog from "../match-reports/MatchReportEventLog";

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

  // Use the active goalkeeper when it belongs to the selected match.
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

  // Load events for the selected goalkeeper.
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
    () => calculateMatchReportStatistics(events),
    [events]
  );

  const fileName = safeFileName(
    `${selectedMatch?.matchName ?? "match"}-${selectedGoalkeeper?.name ?? "goalkeeper"}`
  );

  // Export PDF using the separate utility.
  function exportPDF() {
    if (!selectedMatch || !selectedGoalkeeper) return;

    exportMatchReportPdf({
      selectedMatch,
      selectedGoalkeeper,
      statistics,
      events,
      fileName,
    });
  }

  const canExport =
    Boolean(selectedMatch && selectedGoalkeeper) &&
    !isLoadingEvents;

  return (
    <div className="space-y-6" dir={direction}>
      <PageHeader
        title={t("Match Reports")}
        description={t(
          "Generate and export detailed goalkeeper performance reports."
        )}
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
            {t(
              "Create a match and record scouting events before generating a report."
            )}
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
                {t(
                  "Download the complete goalkeeper performance report as a PDF."
                )}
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
              {t(
                "The PDF includes match information, performance summary, shot type analysis including Shot Out / Crossbar, difficulty analysis, fastbreak analysis, goalkeeper shot analysis, and the detailed scouting event log."
              )}
            </p>
          </section>

          {goalkeepers.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {t(
                "This match has no registered goalkeepers. Add a goalkeeper from Match Info before generating a report."
              )}
            </div>
          ) : (
            <>
              <MatchReportOverview
                statistics={statistics}
                isLoadingEvents={isLoadingEvents}
              />

              {!isLoadingEvents && (
                <>
                  <MatchReportShotAnalysis statistics={statistics} />

                  <MatchReportDifficulty statistics={statistics} />

                  <MatchReportFastbreak statistics={statistics} />

                  <MatchReportGoalkeeperShots statistics={statistics} />

                  <MatchReportEventLog events={events} />
                </>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

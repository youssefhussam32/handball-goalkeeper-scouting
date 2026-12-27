import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Download,
  Trophy,
  Trash2,
} from "lucide-react";

import { db } from "../../db/database";
import type { Match } from "../../types/scouting";
import { useLanguage } from "../../i18n/LanguageContext";
import { exportMatchAsJson } from "../../utils/matchTransfer";

interface MatchHistoryProps {
  activeMatch: Match | null;
  onSelectMatch: (match: Match) => Promise<void>;
  onDeleteMatch: (matchId: number, name: string) => Promise<void>;
  refreshTrigger: number;
  disabled?: boolean;
}

export default function MatchHistory({
  activeMatch,
  onSelectMatch,
  onDeleteMatch,
  refreshTrigger,
  disabled = false,
}: MatchHistoryProps) {
  const { t } = useLanguage();
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSelecting, setIsSelecting] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadMatches() {
      setIsLoading(true);
      setError("");

      try {
        const savedMatches = await db.matches
          .orderBy("createdAt")
          .reverse()
          .toArray();

        if (isMounted) {
          setMatches(savedMatches);
        }
      } catch {
        if (isMounted) {
          setError("Could not load match history.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadMatches();

    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  const formatDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString();
  };

  const handleSelect = async (match: Match) => {
    if (disabled || isSelecting !== null || isDeleting !== null) {
      return;
    }

    setError("");
    setIsSelecting(match.id ?? null);

    try {
      await onSelectMatch(match);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not switch matches.",
      );
    } finally {
      setIsSelecting(null);
    }
  };

  const handleDelete = async (match: Match) => {
    if (
      disabled ||
      match.id === undefined ||
      isSelecting !== null ||
      isDeleting !== null
    ) {
      return;
    }

    setError("");
    setIsDeleting(match.id);

    try {
      await onDeleteMatch(match.id, match.matchName);

      const savedMatches = await db.matches
        .orderBy("createdAt")
        .reverse()
        .toArray();

      setMatches(savedMatches);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete match.",
      );
    } finally {
      setIsDeleting(null);
    }
  };

  const handleExport = async (match: Match) => {
    if (
      match.id === undefined ||
      isSelecting !== null ||
      isDeleting !== null ||
      isExporting !== null
    ) {
      return;
    }

    setError("");
    setMessage("");
    setIsExporting(match.id);

    try {
      await exportMatchAsJson(match.id);
      setMessage("Match exported successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not export this match."
      );
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
          <Trophy size={20} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {t("Match History")}
          </h2>

          <p className="text-sm text-slate-500">
            {t("View, switch, and delete previously created matches.")}
          </p>
        </div>
      </div>

      {disabled && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          {t("Pause the match timer before switching or deleting matches.")}
        </p>
      )}

      {isLoading && (
        <p className="text-sm text-slate-500">
          {t("Loading matches...")}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {t(error)}
        </p>
      )}

      {message && (
        <p className="mb-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          {t(message)}
        </p>
      )}

      {!isLoading && matches.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          {t("No matches saved yet. Create your first match above.")}
        </p>
      )}

      {!isLoading && matches.length > 0 && (
        <div className="space-y-3">
          {matches.map((match) => {
            const isActive = activeMatch?.id === match.id;
            const isThisSelecting = isSelecting === match.id;
            const isThisDeleting = isDeleting === match.id;

            return (
              <div
                key={match.id}
                className={`flex flex-col justify-between gap-4 rounded-lg border p-4 sm:flex-row sm:items-center ${
                  isActive
                    ? "border-blue-300 bg-blue-50"
                    : "border-slate-200"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">
                      {match.matchName}
                    </h3>

                    {isActive && (
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                        {t("Active Match")}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-slate-600">
                    {match.homeTeam} vs {match.awayTeam}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={14} />
                      {formatDate(match.matchDate)}
                    </span>

                    {match.competition && (
                      <span>{match.competition}</span>
                    )}

                    {match.venue && (
                      <span>{match.venue}</span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {isActive ? (
                    <span className="flex items-center gap-2 text-sm font-medium text-blue-700">
                      <CheckCircle2 size={17} />
                      {t("Currently selected")}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        disabled ||
                        isSelecting !== null ||
                        isDeleting !== null ||
                        isExporting !== null
                      }
                      onClick={() => void handleSelect(match)}
                      className="min-h-11 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isThisSelecting
                        ? t("Switching...")
                        : t("Select Match")}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={
                      match.id === undefined ||
                      isSelecting !== null ||
                      isDeleting !== null ||
                      isExporting !== null
                    }
                    onClick={() => void handleExport(match)}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download size={16} />
                    {isExporting === match.id
                      ? t("Exporting...")
                      : t("Share Match")}
                  </button>

                  <button
                    type="button"
                    disabled={
                      disabled ||
                      isSelecting !== null ||
                      isDeleting !== null ||
                      isExporting !== null
                    }
                    onClick={() => void handleDelete(match)}
                    className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    {isThisDeleting ? t("Deleting...") : t("Delete")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
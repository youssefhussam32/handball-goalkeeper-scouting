import { useRef, useState, type ChangeEvent } from "react";
import { History, Trash2, Upload } from "lucide-react";

import PageHeader from "../ui/PageHeader";
import MatchHistory from "../matches/MatchHistory";
import { useScouting } from "../scouting/ScoutingContext";
import { useLanguage } from "../../i18n/LanguageContext";
import { importMatchFromFile } from "../../utils/matchTransfer";

export default function MatchHistoryPage() {
  const { t } = useLanguage();
  const {
    activeMatch,
    selectMatch,
    deleteMatch,
    deleteAllMatches,
    isRunning,
  } = useScouting();

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const importFileRef = useRef<HTMLInputElement>(null);

  const handleSelectMatch = async (
    match: NonNullable<typeof activeMatch>,
  ) => {
    await selectMatch(match);

    setError("");
    setMessage(`"${match.matchName}" is now the active match.`);
  };

  const handleDeleteMatch = async (
    matchId: number,
    name: string,
  ) => {
    const confirmed = window.confirm(
      `${t("Are you sure you want to delete")} "${name}"?\n\n${t("All goalkeepers and scouting events belonging to this match will also be deleted.")}`,
    );

    if (!confirmed) return;

    await deleteMatch(matchId);

    setMessage(`"${name}" was deleted successfully.`);
    setError("");

    setRefreshTrigger((current) => current + 1);
  };

  const handleDeleteAllHistory = async () => {
    const confirmed = window.confirm(
      `${t("Are you sure you want to delete ALL match history?")}\n\n${t("This will permanently delete every saved match, goalkeeper, and scouting event.")}`,
    );

    if (!confirmed) return;

    setIsDeletingAll(true);
    setMessage("");
    setError("");

    try {
      await deleteAllMatches();

      setMessage("All match history was deleted successfully.");

      setRefreshTrigger((current) => current + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete match history.",
      );
    } finally {
      setIsDeletingAll(false);
    }
  };

  const handleImportMatch = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setIsImporting(true);
    setMessage("");
    setError("");

    try {
      const importedMatch = await importMatchFromFile(file);
      setMessage(
        `${t("Match imported successfully.")} ${importedMatch.matchName}`
      );
      setRefreshTrigger((current) => current + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not import this match."
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Match History"
        description="Manage your previous matches, switch between sessions, and delete saved records."
      />

      <div className="space-y-6">
        {/* Match History Management */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                <History size={22} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Match History Management
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Manage all previously saved scouting sessions.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                ref={importFileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(event) => void handleImportMatch(event)}
              />
              <button
                type="button"
                onClick={() => importFileRef.current?.click()}
                disabled={isImporting}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload size={17} />
                {isImporting ? t("Importing...") : t("Import Match")}
              </button>

              <button
                type="button"
                onClick={() => void handleDeleteAllHistory()}
                disabled={isRunning || isDeletingAll}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={17} />

                {isDeletingAll
                  ? "Deleting..."
                  : "Delete All History"}
              </button>
            </div>
          </div>

          {isRunning && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              Pause the match timer before deleting match history.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {t(error)}
            </p>
          )}

          {message && (
            <p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              {t(message)}
            </p>
          )}
        </section>

        {/* Saved Matches */}
        <MatchHistory
          activeMatch={activeMatch}
          onSelectMatch={handleSelectMatch}
          onDeleteMatch={handleDeleteMatch}
          refreshTrigger={refreshTrigger}
          disabled={isRunning || isDeletingAll}
        />
      </div>
    </>
  );
}
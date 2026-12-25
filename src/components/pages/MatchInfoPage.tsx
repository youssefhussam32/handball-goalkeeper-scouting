
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  Search,
  Shield,
  CheckCircle2,
} from "lucide-react";

import PageHeader from "../ui/PageHeader";
import { useScouting } from "../scouting/ScoutingContext";
import { db } from "../../db/database";
import type { Goalkeeper } from "../../types/scouting";

interface GoalkeeperDraft {
  id: number;
  name: string;
  jerseyNumber: string;
}

interface ExistingGoalkeeper extends Goalkeeper {
  duplicateIds: number[];
}

export default function MatchInfoPage() {
  const {
    activeMatch,
    selectMatch,
    goalkeepers,
    selectedGoalkeeper,
    deleteGoalkeeper,
    isRunning,
  } = useScouting();

  const [matchName, setMatchName] = useState("");
  const [competition, setCompetition] = useState("");
  const [matchDate, setMatchDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [venue, setVenue] = useState("");

  const [goalkeeperDrafts, setGoalkeeperDrafts] = useState<
    GoalkeeperDraft[]
  >([{ id: 1, name: "", jerseyNumber: "" }]);

  const [existingGoalkeepers, setExistingGoalkeepers] = useState<
    ExistingGoalkeeper[]
  >([]);

  const [selectedExistingIds, setSelectedExistingIds] = useState<number[]>(
    []
  );

  const [goalkeeperSearch, setGoalkeeperSearch] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  // Load all goalkeeper records and display each goalkeeper only once.
  useEffect(() => {
    let cancelled = false;

    const loadExistingGoalkeepers = async () => {
      try {
        const savedGoalkeepers = await db.goalkeepers.toArray();

        if (cancelled) return;

        const uniqueGoalkeepers = new Map<string, ExistingGoalkeeper>();

        for (const goalkeeper of savedGoalkeepers) {
          if (goalkeeper.id === undefined) continue;

          const normalizedName = goalkeeper.name
            .trim()
            .toLowerCase();

          const normalizedNumber = goalkeeper.jerseyNumber
            .trim()
            .toLowerCase();

          const uniqueKey = `${normalizedName}::${normalizedNumber}`;

          const existing = uniqueGoalkeepers.get(uniqueKey);

          if (existing) {
            existing.duplicateIds.push(goalkeeper.id);

            // Keep the earliest record as the representative.
            if (goalkeeper.createdAt < existing.createdAt) {
              existing.id = goalkeeper.id;
              existing.matchId = goalkeeper.matchId;
              existing.name = goalkeeper.name;
              existing.jerseyNumber = goalkeeper.jerseyNumber;
              existing.createdAt = goalkeeper.createdAt;
            }
          } else {
            uniqueGoalkeepers.set(uniqueKey, {
              ...goalkeeper,
              duplicateIds: [goalkeeper.id],
            });
          }
        }

        const availableGoalkeepers = Array.from(
          uniqueGoalkeepers.values()
        ).sort((a, b) => a.name.localeCompare(b.name));

        if (!cancelled) {
          setExistingGoalkeepers(availableGoalkeepers);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load existing goalkeepers.");
        }
      }
    };

    loadExistingGoalkeepers();

    return () => {
      cancelled = true;
    };
  }, [refreshVersion]);

  const filteredGoalkeepers = existingGoalkeepers.filter(
    (goalkeeper) => {
      const search = goalkeeperSearch.trim().toLowerCase();

      return (
        goalkeeper.name.toLowerCase().includes(search) ||
        goalkeeper.jerseyNumber.toLowerCase().includes(search)
      );
    }
  );

  const addGoalkeeperRow = () => {
    setGoalkeeperDrafts((current) => [
      ...current,
      {
        id: Date.now() + current.length,
        name: "",
        jerseyNumber: "",
      },
    ]);
  };

  const removeGoalkeeperRow = (id: number) => {
    setGoalkeeperDrafts((current) =>
      current.length > 1
        ? current.filter((goalkeeper) => goalkeeper.id !== id)
        : current
    );
  };

  const updateGoalkeeper = (
    id: number,
    field: "name" | "jerseyNumber",
    value: string
  ) => {
    setGoalkeeperDrafts((current) =>
      current.map((goalkeeper) =>
        goalkeeper.id === id
          ? { ...goalkeeper, [field]: value }
          : goalkeeper
      )
    );
  };

  const toggleExistingGoalkeeper = (id: number) => {
    setSelectedExistingIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  // Delete every database record belonging to this goalkeeper identity.
  const handleDeleteExistingGoalkeeper = async (
    goalkeeper: ExistingGoalkeeper
  ) => {
    const confirmed = window.confirm(
      `Permanently delete ${goalkeeper.name} (#${goalkeeper.jerseyNumber})?\n\nThis goalkeeper has ${goalkeeper.duplicateIds.length} record(s) across previous matches.\n\nAll these records and their associated scouting events will be permanently deleted. This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setIsDeleting(true);

    try {
      for (const goalkeeperId of goalkeeper.duplicateIds) {
        await deleteGoalkeeper(goalkeeperId);
      }

      setSelectedExistingIds((current) =>
        current.filter((id) => id !== goalkeeper.id)
      );

      setRefreshVersion((current) => current + 1);

      setMessage(`${goalkeeper.name} was deleted successfully.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete goalkeeper."
      );

      setRefreshVersion((current) => current + 1);
    } finally {
      setIsDeleting(false);
    }
  };

  // Delete a goalkeeper from the currently active match.
  const handleDeleteActiveGoalkeeper = async (
    goalkeeperId: number
  ) => {
    const goalkeeper = goalkeepers.find(
      (item) => item.id === goalkeeperId
    );

    if (!goalkeeper) return;

    const confirmed = window.confirm(
      `Delete ${goalkeeper.name} (#${goalkeeper.jerseyNumber}) from the active match?\n\nAll scouting events recorded for this goalkeeper in this match will also be permanently deleted.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setIsDeleting(true);

    try {
      await deleteGoalkeeper(goalkeeperId);

      setRefreshVersion((current) => current + 1);
      setMessage(`${goalkeeper.name} was deleted from the active match.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not delete goalkeeper."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (isRunning) {
      setError("Pause the match timer before creating another match.");
      return;
    }

    const validGoalkeepers = goalkeeperDrafts.filter(
      (goalkeeper) =>
        goalkeeper.name.trim() &&
        goalkeeper.jerseyNumber.trim()
    );

    const hasIncompleteRow = goalkeeperDrafts.some(
      (goalkeeper) =>
        (goalkeeper.name.trim() || goalkeeper.jerseyNumber.trim()) &&
        (!goalkeeper.name.trim() || !goalkeeper.jerseyNumber.trim())
    );

    if (hasIncompleteRow) {
      setError(
        "Complete or remove every partially filled goalkeeper row."
      );
      return;
    }

    if (
      validGoalkeepers.length === 0 &&
      selectedExistingIds.length === 0
    ) {
      setError(
        "Select at least one existing goalkeeper or add a new one."
      );
      return;
    }

    const selectedExisting = existingGoalkeepers.filter(
      (goalkeeper) =>
        goalkeeper.id !== undefined &&
        selectedExistingIds.includes(goalkeeper.id)
    );

    if (selectedExisting.length !== selectedExistingIds.length) {
      setError(
        "One or more selected goalkeepers are no longer available."
      );
      return;
    }

    setIsSaving(true);

    try {
      const savedMatchId = await db.transaction(
        "rw",
        db.matches,
        db.goalkeepers,
        async () => {
          const matchId = await db.matches.add({
            matchName: matchName.trim(),
            competition: competition.trim(),
            matchDate,
            homeTeam: homeTeam.trim(),
            awayTeam: awayTeam.trim(),
            venue: venue.trim(),
            createdAt: Date.now(),
          });

          const goalkeeperRecords = [
            ...selectedExisting.map((goalkeeper) => ({
              matchId,
              name: goalkeeper.name,
              jerseyNumber: goalkeeper.jerseyNumber,
              createdAt: Date.now(),
            })),

            ...validGoalkeepers.map((goalkeeper) => ({
              matchId,
              name: goalkeeper.name.trim(),
              jerseyNumber: goalkeeper.jerseyNumber.trim(),
              createdAt: Date.now(),
            })),
          ];

          await db.goalkeepers.bulkAdd(goalkeeperRecords);

          return matchId;
        }
      );

      const savedMatch = await db.matches.get(savedMatchId);

      if (!savedMatch) {
        throw new Error("Could not load the saved match.");
      }

      await selectMatch(savedMatch);

      setRefreshVersion((current) => current + 1);
      setMessage("Match and goalkeepers saved successfully.");

      setMatchName("");
      setCompetition("");
      setMatchDate(new Date().toISOString().slice(0, 10));
      setHomeTeam("");
      setAwayTeam("");
      setVenue("");

      setGoalkeeperDrafts([
        {
          id: Date.now(),
          name: "",
          jerseyNumber: "",
        },
      ]);

      setSelectedExistingIds([]);
      setGoalkeeperSearch("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Match Info"
        description="Create matches and register goalkeepers."
      />

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          {message}
        </div>
      )}

      {/* Active Match */}
      {activeMatch && (
        <section className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Shield size={22} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Current Active Match
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-900">
                {activeMatch.matchName}
              </h2>

              <p className="text-sm text-slate-600">
                {activeMatch.homeTeam} vs {activeMatch.awayTeam}
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-blue-100 pt-3 text-sm text-slate-600">
            {goalkeepers.length} registered goalkeeper(s)
          </div>
        </section>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Match Details */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Match Details
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                Match Name *
              </label>

              <input
                required
                className={inputClass}
                value={matchName}
                onChange={(e) => setMatchName(e.target.value)}
                placeholder="e.g. League Match 1"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Competition
              </label>

              <input
                className={inputClass}
                value={competition}
                onChange={(e) => setCompetition(e.target.value)}
                placeholder="e.g. Premier League"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Match Date *
              </label>

              <input
                required
                type="date"
                className={inputClass}
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Venue
              </label>

              <input
                className={inputClass}
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g. Cairo Stadium"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Home Team *
              </label>

              <input
                required
                className={inputClass}
                value={homeTeam}
                onChange={(e) => setHomeTeam(e.target.value)}
                placeholder="Home team"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Away Team *
              </label>

              <input
                required
                className={inputClass}
                value={awayTeam}
                onChange={(e) => setAwayTeam(e.target.value)}
                placeholder="Away team"
              />
            </div>
          </div>
        </section>

        {/* Add New Goalkeepers */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Add New Goalkeepers
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Register goalkeepers who are not already in your records.
              </p>
            </div>

            <button
              type="button"
              onClick={addGoalkeeperRow}
              disabled={isSaving || isDeleting || isRunning}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={17} />
              Add Goalkeeper
            </button>
          </div>

          <div className="space-y-3">
            {goalkeeperDrafts.map((goalkeeper, index) => (
              <div
                key={goalkeeper.id}
                className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_180px_auto]"
              >
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500">
                    Goalkeeper {index + 1} — Name
                  </label>

                  <input
                    className={inputClass}
                    value={goalkeeper.name}
                    disabled={isSaving || isDeleting || isRunning}
                    onChange={(e) =>
                      updateGoalkeeper(
                        goalkeeper.id,
                        "name",
                        e.target.value
                      )
                    }
                    placeholder="Goalkeeper name"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-500">
                    Jersey Number
                  </label>

                  <input
                    className={inputClass}
                    value={goalkeeper.jerseyNumber}
                    disabled={isSaving || isDeleting || isRunning}
                    onChange={(e) =>
                      updateGoalkeeper(
                        goalkeeper.id,
                        "jerseyNumber",
                        e.target.value
                      )
                    }
                    placeholder="e.g. 16"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => removeGoalkeeperRow(goalkeeper.id)}
                    disabled={
                      goalkeeperDrafts.length === 1 ||
                      isSaving ||
                      isDeleting ||
                      isRunning
                    }
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30 sm:w-auto"
                    aria-label={`Remove goalkeeper ${index + 1}`}
                  >
                    <Trash2 size={17} />
                    <span className="sm:hidden">Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={isSaving || isRunning || isDeleting}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Save size={18} />

            {isRunning
              ? "Pause the match before creating another"
              : isSaving
                ? "Saving..."
                : "Save Match Information"}
          </button>
        </section>

        {/* Existing Goalkeepers */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Existing Goalkeepers
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select previously registered goalkeepers for this match.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              {selectedExistingIds.length} Selected
            </span>
          </div>

          <div className="relative mb-4">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={goalkeeperSearch}
              onChange={(e) => setGoalkeeperSearch(e.target.value)}
              placeholder="Search goalkeeper name or jersey number..."
              className={`${inputClass} pl-10`}
            />
          </div>

          {existingGoalkeepers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <Shield
                size={32}
                className="mx-auto mb-3 text-slate-400"
              />

              <p className="font-semibold text-slate-700">
                No existing goalkeepers
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Register your first goalkeeper above.
              </p>
            </div>
          ) : filteredGoalkeepers.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              No goalkeepers match your search.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredGoalkeepers.map((goalkeeper) => {
                const id = goalkeeper.id!;
                const isSelected = selectedExistingIds.includes(id);

                return (
                  <div
                    key={`${goalkeeper.name}-${goalkeeper.jerseyNumber}`}
                    className={`flex flex-wrap items-center gap-3 rounded-xl border p-4 transition ${
                      isSelected
                        ? "border-blue-400 bg-blue-50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isSaving || isDeleting || isRunning}
                        onChange={() => toggleExistingGoalkeeper(id)}
                        className="h-5 w-5 shrink-0 accent-blue-600"
                      />

                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                          isSelected
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        #{goalkeeper.jerseyNumber}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">
                          {goalkeeper.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Jersey #{goalkeeper.jerseyNumber}
                        </p>
                      </div>
                    </label>

                    <div className="flex items-center gap-2">
                      {isSelected && (
                        <span className="flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          <CheckCircle2 size={13} />
                          Selected
                        </span>
                      )}

                      <button
                        type="button"
                        disabled={isRunning || isDeleting || isSaving}
                        onClick={() =>
                          handleDeleteExistingGoalkeeper(goalkeeper)
                        }
                        className="flex min-h-10 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              Available: {filteredGoalkeepers.length}
            </p>

            <p className="text-sm font-semibold text-blue-700">
              Selected: {selectedExistingIds.length}
            </p>
          </div>
        </section>

        {/* Registered Goalkeepers in Active Match */}
        {activeMatch && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Registered Goalkeepers in Active Match
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Goalkeepers currently registered in {activeMatch.matchName}.
              </p>
            </div>

            {goalkeepers.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                No goalkeepers registered for this match.
              </p>
            ) : (
              <div className="space-y-2">
                {goalkeepers.map((goalkeeper) => (
                  <div
                    key={goalkeeper.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {goalkeeper.name}

                        {selectedGoalkeeper?.id === goalkeeper.id && (
                          <span className="ml-2 rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                            Selected
                          </span>
                        )}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Jersey #{goalkeeper.jerseyNumber}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isRunning || isDeleting}
                      onClick={() =>
                        goalkeeper.id !== undefined &&
                        handleDeleteActiveGoalkeeper(goalkeeper.id)
                      }
                      className="flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </form>
    </div>
  );
}

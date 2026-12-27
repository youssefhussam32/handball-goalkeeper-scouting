
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  Search,
  Shield,
  CheckCircle2,
  Pencil,
  X,
} from "lucide-react";

import PageHeader from "../ui/PageHeader";
import { useToast } from "../ui/ToastProvider";
import { useScouting } from "../scouting/ScoutingContext";
import { db } from "../../db/database";
import type { Goalkeeper } from "../../types/scouting";
import { useLanguage } from "../../i18n/LanguageContext";

interface GoalkeeperDraft {
  id: number;
  name: string;
  jerseyNumber: string;
}

interface ExistingGoalkeeper extends Goalkeeper {
  duplicateIds: number[];
}

interface MatchInfoDraft {
  matchName: string;
  competition: string;
  matchDate: string;
  homeTeam: string;
  awayTeam: string;
  venue: string;
  periodCount: number;
  periodDurationMinutes: number;
  goalkeeperDrafts: GoalkeeperDraft[];
  selectedExistingIds: number[];
  goalkeeperSearch: string;
}

const MATCH_INFO_DRAFT_KEY = "handball-scouting-match-info-draft";
const DEFAULT_PERIOD_COUNT = 2;
const DEFAULT_PERIOD_DURATION_MINUTES = 30;
const MAX_PERIOD_COUNT = 12;
const MAX_PERIOD_DURATION_MINUTES = 180;

const createDefaultDraft = (): MatchInfoDraft => ({
  matchName: "",
  competition: "",
  matchDate: new Date().toISOString().slice(0, 10),
  homeTeam: "",
  awayTeam: "",
  venue: "",
  periodCount: DEFAULT_PERIOD_COUNT,
  periodDurationMinutes: DEFAULT_PERIOD_DURATION_MINUTES,
  goalkeeperDrafts: [
    {
      id: 1,
      name: "",
      jerseyNumber: "",
    },
  ],
  selectedExistingIds: [],
  goalkeeperSearch: "",
});

const loadMatchInfoDraft = (): MatchInfoDraft => {
  const defaults = createDefaultDraft();

  try {
    const saved = localStorage.getItem(MATCH_INFO_DRAFT_KEY);

    if (!saved) return defaults;

    const parsed = JSON.parse(saved) as Partial<MatchInfoDraft>;
    const periodCount =
      typeof parsed.periodCount === "number" &&
      Number.isInteger(parsed.periodCount) &&
      parsed.periodCount > 0 &&
      parsed.periodCount <= MAX_PERIOD_COUNT
        ? parsed.periodCount
        : defaults.periodCount;
    const savedPeriodDurations = (
      parsed as Partial<MatchInfoDraft> & {
        periodDurationsMinutes?: unknown;
      }
    ).periodDurationsMinutes;
    const savedDuration =
      typeof parsed.periodDurationMinutes === "number"
        ? parsed.periodDurationMinutes
        : Array.isArray(savedPeriodDurations)
          ? savedPeriodDurations[0]
          : undefined;
    const periodDurationMinutes =
      typeof savedDuration === "number" &&
      Number.isInteger(savedDuration) &&
      savedDuration > 0 &&
      savedDuration <= MAX_PERIOD_DURATION_MINUTES
        ? savedDuration
        : defaults.periodDurationMinutes;

    return {
      matchName:
        typeof parsed.matchName === "string"
          ? parsed.matchName
          : defaults.matchName,

      competition:
        typeof parsed.competition === "string"
          ? parsed.competition
          : defaults.competition,

      matchDate:
        typeof parsed.matchDate === "string"
          ? parsed.matchDate
          : defaults.matchDate,

      homeTeam:
        typeof parsed.homeTeam === "string"
          ? parsed.homeTeam
          : defaults.homeTeam,

      awayTeam:
        typeof parsed.awayTeam === "string"
          ? parsed.awayTeam
          : defaults.awayTeam,

      venue:
        typeof parsed.venue === "string"
          ? parsed.venue
          : defaults.venue,

      periodCount,
      periodDurationMinutes,

      goalkeeperDrafts:
        Array.isArray(parsed.goalkeeperDrafts) &&
        parsed.goalkeeperDrafts.length > 0
          ? parsed.goalkeeperDrafts
          : defaults.goalkeeperDrafts,

      selectedExistingIds: Array.isArray(parsed.selectedExistingIds)
        ? parsed.selectedExistingIds.filter(
            (id): id is number => typeof id === "number"
          )
        : defaults.selectedExistingIds,

      goalkeeperSearch:
        typeof parsed.goalkeeperSearch === "string"
          ? parsed.goalkeeperSearch
          : defaults.goalkeeperSearch,
    };
  } catch {
    return defaults;
  }
};

export default function MatchInfoPage() {
  const { t } = useLanguage();
  const toast = useToast();

  const {
    activeMatch,
    selectMatch,
    goalkeepers,
    selectedGoalkeeper,
    archiveGoalkeeper,
    isRunning,
  } = useScouting();

  // Load unfinished form information once when this page mounts.
  const [initialDraft] = useState<MatchInfoDraft>(loadMatchInfoDraft);

  const [matchName, setMatchName] = useState(initialDraft.matchName);
  const [competition, setCompetition] = useState(initialDraft.competition);
  const [matchDate, setMatchDate] = useState(initialDraft.matchDate);
  const [homeTeam, setHomeTeam] = useState(initialDraft.homeTeam);
  const [awayTeam, setAwayTeam] = useState(initialDraft.awayTeam);
  const [venue, setVenue] = useState(initialDraft.venue);
  const [periodCount, setPeriodCount] = useState(initialDraft.periodCount);
  const [periodDurationMinutes, setPeriodDurationMinutes] = useState(
    initialDraft.periodDurationMinutes
  );

  const [goalkeeperDrafts, setGoalkeeperDrafts] = useState<
    GoalkeeperDraft[]
  >(initialDraft.goalkeeperDrafts);

  const [existingGoalkeepers, setExistingGoalkeepers] = useState<
    ExistingGoalkeeper[]
  >([]);

  const [selectedExistingIds, setSelectedExistingIds] = useState<number[]>(
    initialDraft.selectedExistingIds
  );

  const [goalkeeperSearch, setGoalkeeperSearch] = useState(
    initialDraft.goalkeeperSearch
  );

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingGoalkeeperId, setEditingGoalkeeperId] = useState<
    number | null
  >(null);
  const [editedGoalkeeperName, setEditedGoalkeeperName] = useState("");
  const [editedJerseyNumber, setEditedJerseyNumber] = useState("");
  const [isUpdatingGoalkeeper, setIsUpdatingGoalkeeper] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  // Automatically save unfinished form information in localStorage.
  useEffect(() => {
    const draft: MatchInfoDraft = {
      matchName,
      competition,
      matchDate,
      homeTeam,
      awayTeam,
      venue,
      periodCount,
      periodDurationMinutes,
      goalkeeperDrafts,
      selectedExistingIds,
      goalkeeperSearch,
    };

    try {
      localStorage.setItem(
        MATCH_INFO_DRAFT_KEY,
        JSON.stringify(draft)
      );
    } catch (err) {
      console.error("Could not save Match Info draft:", err);
    }
  }, [
    matchName,
    competition,
    matchDate,
    homeTeam,
    awayTeam,
    venue,
    periodCount,
    periodDurationMinutes,
    goalkeeperDrafts,
    selectedExistingIds,
    goalkeeperSearch,
  ]);

  // Load all goalkeeper records and display each goalkeeper only once.
  useEffect(() => {
    let cancelled = false;

    const loadExistingGoalkeepers = async () => {
      try {
        const savedGoalkeepers = (await db.goalkeepers.toArray()).filter(
          (goalkeeper) => goalkeeper.archivedAt === undefined
        );

        if (cancelled) return;

        const uniqueGoalkeepers = new Map<string, ExistingGoalkeeper>();

        for (const goalkeeper of savedGoalkeepers) {
          if (goalkeeper.id === undefined) continue;

          const normalizedName = goalkeeper.name.trim().toLowerCase();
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
          toast.error(
            t("Loading failed"),
            t("Could not load existing goalkeepers.")
          );
        }
      }
    };

    void loadExistingGoalkeepers();

    return () => {
      cancelled = true;
    };
  }, [refreshVersion, toast, t]);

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

  const startEditingGoalkeeper = (goalkeeper: ExistingGoalkeeper) => {
    if (goalkeeper.id === undefined) return;

    setEditingGoalkeeperId(goalkeeper.id);
    setEditedGoalkeeperName(goalkeeper.name);
    setEditedJerseyNumber(goalkeeper.jerseyNumber);
  };

  const saveEditedGoalkeeper = async (
    goalkeeper: ExistingGoalkeeper
  ) => {
    const name = editedGoalkeeperName.trim();
    const jerseyNumber = editedJerseyNumber.trim();

    if (!name || !jerseyNumber) {
      toast.warning(
        t("Incomplete goalkeeper information"),
        t("Enter a goalkeeper name and jersey number.")
      );
      return;
    }

    if (!/^\d+$/.test(jerseyNumber)) {
      toast.warning(
        t("Invalid jersey number"),
        t("Jersey number must contain only digits.")
      );
      return;
    }

    setIsUpdatingGoalkeeper(true);

    try {
      await db.transaction("rw", db.goalkeepers, async () => {
        for (const goalkeeperId of goalkeeper.duplicateIds) {
          const savedGoalkeeper = await db.goalkeepers.get(goalkeeperId);

          if (!savedGoalkeeper || savedGoalkeeper.archivedAt !== undefined) {
            throw new Error("This goalkeeper is no longer available.");
          }

          await db.goalkeepers.update(goalkeeperId, {
            name,
            jerseyNumber,
          });
        }
      });

      setEditingGoalkeeperId(null);
      setRefreshVersion((current) => current + 1);
      toast.success(
        t("Goalkeeper updated!"),
        t("The goalkeeper details were updated successfully.")
      );
    } catch (err) {
      toast.error(
        t("Update failed"),
        t(
          err instanceof Error
            ? err.message
            : "Could not update goalkeeper."
        )
      );
    } finally {
      setIsUpdatingGoalkeeper(false);
    }
  };

  // Archive every database record belonging to this goalkeeper identity.
  const handleDeleteExistingGoalkeeper = async (
    goalkeeper: ExistingGoalkeeper
  ) => {
    const confirmed = window.confirm(
      `${t("Remove")} ${goalkeeper.name} (#${goalkeeper.jerseyNumber})?\n\n${t("This goalkeeper has")} ${goalkeeper.duplicateIds.length} ${t("record(s) across previous matches.")}\n\n${t("Their match records and scouting events will be kept in match history.")}`
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      for (const goalkeeperId of goalkeeper.duplicateIds) {
        await archiveGoalkeeper(goalkeeperId);
      }

      setSelectedExistingIds((current) =>
        current.filter((id) => id !== goalkeeper.id)
      );

      setRefreshVersion((current) => current + 1);

      toast.success(
        t("Goalkeeper deleted!"),
        `${goalkeeper.name} ${t("was removed from available goalkeepers.")}`
      );
    } catch (err) {
      toast.error(
        t("Delete failed"),
        t(
          err instanceof Error
            ? err.message
            : "Could not delete goalkeeper."
        )
      );

      setRefreshVersion((current) => current + 1);
    } finally {
      setIsDeleting(false);
    }
  };

  // Archive a goalkeeper from the currently active match.
  const handleDeleteActiveGoalkeeper = async (
    goalkeeperId: number
  ) => {
    const goalkeeper = goalkeepers.find(
      (item) => item.id === goalkeeperId
    );

    if (!goalkeeper) return;

    const confirmed = window.confirm(
      `${t("Remove")} ${goalkeeper.name} (#${goalkeeper.jerseyNumber}) ${t("from the active match?")}\n\n${t("Their goalkeeper record and scouting events will be kept in match history.")}`
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      await archiveGoalkeeper(goalkeeperId);

      setRefreshVersion((current) => current + 1);

      toast.success(
        t("Goalkeeper deleted!"),
        `${goalkeeper.name} ${t("was removed from the active match.")}`
      );
    } catch (err) {
      toast.error(
        t("Delete failed"),
        t(
          err instanceof Error
            ? err.message
            : "Could not delete goalkeeper."
        )
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isRunning) {
      toast.warning(
        t("Timer is running"),
        t("Pause the match timer before creating another match.")
      );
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
      toast.warning(
        t("Incomplete goalkeeper information"),
        t("Complete or remove every partially filled goalkeeper row.")
      );
      return;
    }

    const hasInvalidJerseyNumber = validGoalkeepers.some(
      (goalkeeper) => !/^\d+$/.test(goalkeeper.jerseyNumber.trim())
    );

    if (hasInvalidJerseyNumber) {
      toast.warning(
        t("Invalid jersey number"),
        t("Jersey number must contain only digits.")
      );
      return;
    }

    if (
      validGoalkeepers.length === 0 &&
      selectedExistingIds.length === 0
    ) {
      toast.warning(
        t("No goalkeeper selected"),
        t("Select at least one existing goalkeeper or add a new one.")
      );
      return;
    }

    const selectedExisting = existingGoalkeepers.filter(
      (goalkeeper) =>
        goalkeeper.id !== undefined &&
        selectedExistingIds.includes(goalkeeper.id)
    );

    if (selectedExisting.length !== selectedExistingIds.length) {
      toast.error(
        t("Goalkeeper unavailable"),
        t("One or more selected goalkeepers are no longer available.")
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
            periodCount,
            periodDurationMinutes,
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

      // Clear the saved draft after the match is successfully saved.
      try {
        localStorage.removeItem(MATCH_INFO_DRAFT_KEY);
      } catch (err) {
        console.error("Could not clear Match Info draft:", err);
      }

      setRefreshVersion((current) => current + 1);

      toast.success(
        t("Match saved successfully!"),
        t("Your match and goalkeepers have been saved.")
      );

      setMatchName("");
      setCompetition("");
      setMatchDate(new Date().toISOString().slice(0, 10));
      setHomeTeam("");
      setAwayTeam("");
      setVenue("");
      setPeriodCount(DEFAULT_PERIOD_COUNT);
      setPeriodDurationMinutes(DEFAULT_PERIOD_DURATION_MINUTES);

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
      toast.error(
        t("Save failed"),
        t(
          err instanceof Error
            ? err.message
            : "Something went wrong while saving."
        )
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

      {/* Active Match */}
      {activeMatch && (
        <section className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Shield size={22} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                {t("Current Active Match")}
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
            {goalkeepers.length} {t("registered goalkeeper(s)")}
          </div>
        </section>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Match Details */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-slate-900">
            {t("Match Details")}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">
                {t("Match Name *")}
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
                {t("Competition")}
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
                {t("Match Date *")}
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
                {t("Venue")}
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
                {t("Home Team *")}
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
                {t("Away Team *")}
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

          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="period-count"
                className="mb-1 block text-sm font-medium"
              >
                {t("Number of Periods")}
              </label>
              <input
                id="period-count"
                required
                type="number"
                min="1"
                max={MAX_PERIOD_COUNT}
                step="1"
                className={inputClass}
                value={periodCount}
                onChange={(event) =>
                  setPeriodCount(Number(event.target.value))
                }
              />
            </div>

            <div>
              <label
                htmlFor="period-duration"
                className="mb-1 block text-sm font-medium"
              >
                {t("Minutes per Period")}
              </label>
              <input
                id="period-duration"
                required
                type="number"
                min="1"
                max={MAX_PERIOD_DURATION_MINUTES}
                step="1"
                className={inputClass}
                value={periodDurationMinutes}
                onChange={(event) =>
                  setPeriodDurationMinutes(Number(event.target.value))
                }
              />
            </div>
          </div>
        </section>

        {/* Add New Goalkeepers */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("Add New Goalkeepers")}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {t("Register goalkeepers who are not already in your records.")}
              </p>
            </div>

            <button
              type="button"
              onClick={addGoalkeeperRow}
              disabled={isSaving || isDeleting || isRunning}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={17} />
              {t("Add Goalkeeper")}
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
                    {t("Goalkeeper")} {index + 1} — {t("Name")}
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
                    {t("Jersey Number")}
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    className={inputClass}
                    value={goalkeeper.jerseyNumber}
                    disabled={isSaving || isDeleting || isRunning}
                    onChange={(e) => {
                      const value = e.target.value;

                      if (value === "" || /^\d+$/.test(value)) {
                        updateGoalkeeper(
                          goalkeeper.id,
                          "jerseyNumber",
                          value
                        );
                      }
                    }}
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
                    aria-label={`${t("Remove goalkeeper")} ${index + 1}`}
                  >
                    <Trash2 size={17} />
                    <span className="sm:hidden">{t("Remove")}</span>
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
              ? t("Pause the match before creating another")
              : isSaving
                ? t("Saving...")
                : t("Save Match Information")}
          </button>
        </section>

        {/* Existing Goalkeepers */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {t("Existing Goalkeepers")}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {t("Select previously registered goalkeepers for this match.")}
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              {selectedExistingIds.length} {t("Selected")}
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
                {t("No existing goalkeepers")}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                {t("Register your first goalkeeper above.")}
              </p>
            </div>
          ) : filteredGoalkeepers.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              {t("No goalkeepers match your search.")}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredGoalkeepers.map((goalkeeper) => {
                const id = goalkeeper.id!;
                const isSelected = selectedExistingIds.includes(id);
                const isEditing = editingGoalkeeperId === id;

                return (
                  <div
                    key={`${goalkeeper.name}-${goalkeeper.jerseyNumber}`}
                    className={`flex flex-wrap items-center gap-3 rounded-xl border p-4 transition ${
                      isSelected
                        ? "border-blue-400 bg-blue-50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    {isEditing ? (
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                        <input
                          type="text"
                          aria-label={t("Goalkeeper name")}
                          value={editedGoalkeeperName}
                          onChange={(event) =>
                            setEditedGoalkeeperName(event.target.value)
                          }
                          className={`${inputClass} min-w-40 flex-1`}
                        />
                        <input
                          type="number"
                          min="0"
                          step="1"
                          aria-label={t("Jersey Number")}
                          value={editedJerseyNumber}
                          onChange={(event) => {
                            const value = event.target.value;

                            if (value === "" || /^\d+$/.test(value)) {
                              setEditedJerseyNumber(value);
                            }
                          }}
                          className={`${inputClass} w-32`}
                        />
                      </div>
                    ) : (
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={
                            isSaving ||
                            isDeleting ||
                            isRunning ||
                            isUpdatingGoalkeeper
                          }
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
                            {t("Jersey Number")} #{goalkeeper.jerseyNumber}
                          </p>
                        </div>
                      </label>
                    )}

                    <div className="flex items-center gap-2">
                      {!isEditing && isSelected && (
                        <span className="flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          <CheckCircle2 size={13} />
                          {t("Selected")}
                        </span>
                      )}

                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            disabled={isUpdatingGoalkeeper}
                            onClick={() =>
                              void saveEditedGoalkeeper(goalkeeper)
                            }
                            className="flex min-h-10 items-center gap-1.5 rounded-lg border border-blue-200 px-3 text-sm font-medium text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Save size={15} />
                            {t("Save changes")}
                          </button>
                          <button
                            type="button"
                            disabled={isUpdatingGoalkeeper}
                            onClick={() => setEditingGoalkeeperId(null)}
                            className="flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <X size={15} />
                            {t("Cancel")}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={
                              isSaving ||
                              isDeleting ||
                              isRunning ||
                              isUpdatingGoalkeeper
                            }
                            onClick={() =>
                              startEditingGoalkeeper(goalkeeper)
                            }
                            className="flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Pencil size={15} />
                            {t("Edit")}
                          </button>

                          <button
                            type="button"
                            disabled={
                              isSaving ||
                              isDeleting ||
                              isRunning ||
                              isUpdatingGoalkeeper
                            }
                            onClick={() =>
                              handleDeleteExistingGoalkeeper(goalkeeper)
                            }
                            className="flex min-h-10 items-center gap-1.5 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={15} />
                            {t("Delete")}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              {t("Available")}: {filteredGoalkeepers.length}
            </p>

            <p className="text-sm font-semibold text-blue-700">
              {t("Selected")}: {selectedExistingIds.length}
            </p>
          </div>
        </section>

        {/* Registered Goalkeepers in Active Match */}
        {activeMatch && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {t("Registered Goalkeepers in Active Match")}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {t("Goalkeepers currently registered in")} {activeMatch.matchName}.
              </p>
            </div>

            {goalkeepers.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                {t("No goalkeepers registered for this match.")}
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
                            {t("Selected")}
                          </span>
                        )}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {t("Jersey Number")} #{goalkeeper.jerseyNumber}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isRunning || isDeleting || isSaving}
                      onClick={() =>
                        goalkeeper.id !== undefined &&
                        handleDeleteActiveGoalkeeper(goalkeeper.id)
                      }
                      className="flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                      {t("Delete")}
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

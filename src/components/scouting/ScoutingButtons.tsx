
import { useRef, useState, type MouseEvent, type KeyboardEvent } from "react";
import {
  LoaderCircle,
  MapPin,
  X,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import type {
  ShotType,
  ScoutingAction,
  ShotLocation,
  ShotDifficulty,
} from "../../types/scouting";

import { calculatePoints } from "../../utils/scoring";
import { useLanguage } from "../../i18n/LanguageContext";
import ShotDifficultySelector from "./ShotDifficultySelector";

interface ScoutingButtonsProps {
  onRecord: (
    shotType: ShotType,
    action: ScoutingAction,
    locations?: {
      shotOrigin?: ShotLocation;
      goalTarget?: ShotLocation;
    },
    difficulty?: ShotDifficulty
  ) => Promise<void>;
}

interface ScoutingButtonAction {
  label: string;
  action: ScoutingAction;
}

interface ScoutingSection {
  type: ShotType;
  actions: ScoutingButtonAction[];
}

interface PendingShot {
  shotType: ShotType;
  item: ScoutingButtonAction;
  shotOrigin?: ShotLocation;
  difficulty?: ShotDifficulty;
}

type LocationStep = "origin" | "target";

const sections: ScoutingSection[] = [
  {
    type: "9m",
    actions: [
      { label: "SAVE", action: "Save" },
      { label: "GOAL", action: "Goal" },
    ],
  },
  {
    type: "7m",
    actions: [
      { label: "SAVE", action: "Save" },
      { label: "GOAL", action: "Goal" },
    ],
  },
  {
    type: "6m",
    actions: [
      { label: "SAVE", action: "Save" },
      { label: "GOAL", action: "Goal" },
    ],
  },
  {
    type: "Wing",
    actions: [
      { label: "SAVE", action: "Save" },
      { label: "GOAL", action: "Goal" },
    ],
  },
  {
    type: "Fastbreak Pass",
    actions: [
      { label: "GOALKEEPER SAVES", action: "Goalkeeper Saves" },
      { label: "PLAYER SCORES", action: "Player Scores" },
      { label: "NO SCORE", action: "Player Doesn't Score" },
      { label: "MISS PASS", action: "Miss Pass" },
    ],
  },
  {
    type: "Goalkeeper Shot",
    actions: [
      { label: "SCORES", action: "Goalkeeper Scores" },
      { label: "MISSES", action: "Goalkeeper Misses" },
    ],
  },
];

const DEFENSIVE_SHOT_TYPES: ShotType[] = [
  "9m",
  "7m",
  "6m",
  "Wing",
];

const usesDifficulty = (
  shotType: ShotType,
  action: ScoutingAction
) =>
  DEFENSIVE_SHOT_TYPES.includes(shotType) ||
  (shotType === "Fastbreak Pass" && action === "Goalkeeper Saves");

const SHOT_OUT_TYPE: ShotType = "Shot Out / Crossbar";

const SHOT_OUT_ACTION: ScoutingButtonAction = {
  label: "SHOT OUT / CROSSBAR",
  action: "Out / Crossbar",
};

export default function ScoutingButtons({
  onRecord,
}: ScoutingButtonsProps) {
  const { t } = useLanguage();

  const [mode, setMode] = useState<"quick" | "detailed">("quick");
  const [difficulty, setDifficulty] =
    useState<ShotDifficulty>("Medium");

  const [savingAction, setSavingAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [pendingShot, setPendingShot] = useState<PendingShot | null>(null);
  const [locationStep, setLocationStep] =
    useState<LocationStep>("origin");

  const isSaving = useRef(false);

  const saveEvent = async (
    shotType: ShotType,
    item: ScoutingButtonAction,
    locations?: {
      shotOrigin?: ShotLocation;
      goalTarget?: ShotLocation;
    },
    selectedDifficulty?: ShotDifficulty
  ) => {
    if (isSaving.current) return;

    isSaving.current = true;

    const actionKey = `${shotType}-${item.action}`;

    setSavingAction(actionKey);
    setFeedback("");

    const eventDifficulty = usesDifficulty(shotType, item.action)
      ? selectedDifficulty ?? difficulty
      : undefined;

    const points = calculatePoints(shotType, item.action);

    try {
      await onRecord(
        shotType,
        item.action,
        locations,
        eventDifficulty
      );

      const pointsText =
        points > 0 ? `+${points}` : String(points);

      const difficultyText = eventDifficulty
        ? ` · ${t(eventDifficulty)}`
        : "";

      setFeedback(
        `${t(shotType)}: ${t(item.action)} (${pointsText})${difficultyText} ${t("recorded")}.`
      );

      setPendingShot(null);
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Could not save the event."
      );
    } finally {
      await new Promise((resolve) => setTimeout(resolve, 300));

      isSaving.current = false;
      setSavingAction(null);
    }
  };

  const handleRecord = (
    shotType: ShotType,
    item: ScoutingButtonAction
  ) => {
    if (isSaving.current) return;

    setFeedback("");

    const selectedDifficulty = usesDifficulty(shotType, item.action)
      ? difficulty
      : undefined;

    if (
      mode === "quick" ||
      shotType === "Fastbreak Pass" ||
      shotType === "Goalkeeper Shot" ||
      shotType === SHOT_OUT_TYPE
    ) {
      void saveEvent(
        shotType,
        item,
        undefined,
        selectedDifficulty
      );
      return;
    }

    setPendingShot({
      shotType,
      item,
      difficulty: selectedDifficulty,
    });

    setLocationStep("origin");
  };

  const handleCourtClick = (
    event: MouseEvent<HTMLDivElement>
  ) => {
    if (!pendingShot || isSaving.current) return;

    const bounds = event.currentTarget.getBoundingClientRect();

    const shotOrigin: ShotLocation = {
      x: Math.max(
        0,
        Math.min(1, (event.clientX - bounds.left) / bounds.width)
      ),
      y: Math.max(
        0,
        Math.min(1, (event.clientY - bounds.top) / bounds.height)
      ),
    };

    setPendingShot((current) =>
      current ? { ...current, shotOrigin } : null
    );

    setLocationStep("target");
  };

  const handleCourtKeyDown = (
    event: KeyboardEvent<HTMLDivElement>
  ) => {
    if (
      !pendingShot ||
      isSaving.current ||
      (event.key !== "Enter" && event.key !== " ")
    ) {
      return;
    }

    event.preventDefault();

    setPendingShot((current) =>
      current
        ? {
            ...current,
            shotOrigin: { x: 0.5, y: 0.5 },
          }
        : null
    );

    setLocationStep("target");
  };

  const handleGoalTarget = (row: number, column: number) => {
    if (!pendingShot?.shotOrigin || isSaving.current) return;

    const goalTarget: ShotLocation = {
      x: (column + 0.5) / 3,
      y: (row + 0.5) / 3,
    };

    void saveEvent(
      pendingShot.shotType,
      pendingShot.item,
      {
        shotOrigin: pendingShot.shotOrigin,
        goalTarget,
      },
      pendingShot.difficulty
    );
  };

  const cancelLocationSelection = () => {
    if (isSaving.current) return;

    setPendingShot(null);
    setFeedback("");
  };

  const renderActionButton = (
    shotType: ShotType,
    item: ScoutingButtonAction
  ) => {
    const actionKey = `${shotType}-${item.action}`;
    const isThisSaving = savingAction === actionKey;

    const points = calculatePoints(shotType, item.action);

    const pointsText =
      points > 0 ? `+${points}` : String(points);

    const displayLabel = `${item.label} ${pointsText}`;

    return (
      <button
        key={actionKey}
        type="button"
        disabled={savingAction !== null || pendingShot !== null}
        onClick={() => handleRecord(shotType, item)}
        className={`flex min-h-16 items-center justify-center gap-2 rounded-xl px-3 py-4 text-sm font-bold transition active:scale-95 disabled:cursor-wait disabled:opacity-50 ${
          points > 0
            ? "bg-green-100 text-green-800 hover:bg-green-200"
            : points < 0
              ? "bg-red-100 text-red-800 hover:bg-red-200"
              : "bg-gray-100 text-gray-800 hover:bg-gray-200"
        }`}
      >
        {isThisSaving ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            <span>{t("Saving...")}</span>
          </>
        ) : (
          t(displayLabel)
        )}
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {/* Recording Mode */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-3">
        <div>
          <p className="font-bold text-gray-900">
            {t("Recording Mode")}
          </p>

          <p className="text-xs text-gray-500">
            {mode === "quick"
              ? t("Record events immediately.")
              : t("Add shot locations while recording.")}
          </p>
        </div>

        <div className="flex rounded-lg bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("quick");
              setPendingShot(null);
            }}
            disabled={savingAction !== null}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
              mode === "quick"
                ? "bg-white text-blue-700 shadow-sm"
                : "text-gray-600"
            }`}
          >
            {t("Quick")}
          </button>

          <button
            type="button"
            onClick={() => setMode("detailed")}
            disabled={savingAction !== null}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
              mode === "detailed"
                ? "bg-white text-blue-700 shadow-sm"
                : "text-gray-600"
            }`}
          >
            {t("Detailed")}
          </button>
        </div>
      </div>

      {/* Difficulty */}
      <ShotDifficultySelector
        value={difficulty}
        onChange={setDifficulty}
      />

      {/* Independent Shot Out / Crossbar */}
      <section className="rounded-xl border bg-white p-4">
        <div className="mb-3">
          <h2 className="text-lg font-bold text-gray-900">
            {t("Shot Out / Crossbar")}
          </h2>

          <p className="text-sm text-gray-500">
            {t("Independent event. No shot type or location required.")}
          </p>
        </div>

        <button
          type="button"
          disabled={savingAction !== null || pendingShot !== null}
          onClick={() =>
            handleRecord(SHOT_OUT_TYPE, SHOT_OUT_ACTION)
          }
          className="flex min-h-16 w-full items-center justify-center gap-2 rounded-xl bg-green-100 px-3 py-4 text-sm font-bold text-green-800 transition hover:bg-green-200 active:scale-95 disabled:cursor-wait disabled:opacity-50"
        >
          {savingAction ===
          `${SHOT_OUT_TYPE}-${SHOT_OUT_ACTION.action}` ? (
            <>
              <LoaderCircle className="size-5 animate-spin" />
              {t("Saving...")}
            </>
          ) : (
            <>
              {t("SHOT OUT / CROSSBAR")}
              <span className="rounded-md bg-green-200 px-2 py-1">
                +0.5
              </span>
            </>
          )}
        </button>
      </section>

      {/* Shot Type Sections */}
      {sections.map((section) => (
        <div
          key={section.type}
          className="rounded-xl border bg-white p-4"
        >
          <h2 className="mb-3 text-lg font-bold">
            {t(section.type)}
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {section.actions.map((item) =>
              renderActionButton(section.type, item)
            )}
          </div>
        </div>
      ))}

      {/* Detailed Location Selection */}
      {pendingShot && (
        <div className="rounded-2xl border-2 border-blue-200 bg-white p-4 shadow-lg">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="size-5 text-blue-600" />

                <h3 className="font-bold text-gray-900">
                  {t("Shot Location")}
                </h3>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                {t(pendingShot.shotType)} ·{" "}
                {t(pendingShot.item.action)} ·{" "}
                {t(pendingShot.difficulty ?? "Medium")}
              </p>
            </div>

            <button
              type="button"
              onClick={cancelLocationSelection}
              disabled={savingAction !== null}
              aria-label="Cancel location selection"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <X className="size-5" />
            </button>
          </div>

          {locationStep === "origin" ? (
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-gray-800">
                  {t("1. Where was the shot taken?")}
                </p>

                <p className="text-sm text-gray-500">
                  {t("Tap the approximate shooting position on the court.")}
                </p>
              </div>

              <div
                role="button"
                tabIndex={0}
                aria-label="Select shot origin on handball court"
                onClick={handleCourtClick}
                onKeyDown={handleCourtKeyDown}
                className="relative w-full cursor-crosshair overflow-hidden rounded-xl border-2 border-slate-300 bg-amber-50 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <svg
                  viewBox="0 0 600 360"
                  className="pointer-events-none block w-full"
                  aria-hidden="true"
                >
                  <rect
                    x="2"
                    y="2"
                    width="596"
                    height="356"
                    rx="5"
                    fill="#e8c99b"
                    stroke="#ffffff"
                    strokeWidth="4"
                  />

                  <rect
                    x="2"
                    y="2"
                    width="596"
                    height="356"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="5"
                  />

                  <line
                    x1="300"
                    y1="2"
                    x2="300"
                    y2="358"
                    stroke="#ffffff"
                    strokeWidth="3"
                  />

                  <circle
                    cx="300"
                    cy="180"
                    r="48"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3"
                  />

                  <path
                    d="M 105 2 A 195 195 0 0 1 105 358"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeDasharray="8 7"
                  />

                  <path
                    d="M 145 2 A 155 155 0 0 1 145 358"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3"
                  />

                  <path
                    d="M 55 2 A 245 245 0 0 1 55 358"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3"
                  />

                  <rect
                    x="2"
                    y="130"
                    width="28"
                    height="100"
                    fill="#64748b"
                    stroke="#ffffff"
                    strokeWidth="3"
                  />

                  <text
                    x="300"
                    y="180"
                    fill="#79552f"
                    fontSize="19"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontWeight="bold"
                  >
                    TAP POSITION
                  </text>
                </svg>
              </div>

              <p className="text-center text-xs text-gray-500">
                {t("Court diagram is a location reference, not a scale drawing.")}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-gray-800">
                    {t("2. Where did the ball reach the goal?")}
                  </p>

                  <p className="text-sm text-gray-500">
                    {t("Select one of the nine goal zones.")}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setLocationStep("origin")}
                  disabled={savingAction !== null}
                  className="flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
                >
                  <ArrowLeft className="size-4" />
                  {t("Back")}
                </button>
              </div>

              <div className="mx-auto max-w-md rounded-xl bg-slate-900 p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-white/70">
                  <span>{t("GOAL")}</span>
                  <span>{t("Select target zone")}</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {[0, 1, 2].map((row) =>
                    [0, 1, 2].map((column) => (
                      <button
                        key={`${row}-${column}`}
                        type="button"
                        disabled={savingAction !== null}
                        onClick={() =>
                          handleGoalTarget(row, column)
                        }
                        className="flex aspect-square items-center justify-center rounded-md border border-white/50 bg-blue-600/80 text-lg font-bold text-white transition hover:bg-blue-500 active:scale-95 disabled:opacity-50"
                        aria-label={`Goal zone row ${row + 1}, column ${column + 1}`}
                      >
                        {row * 3 + column + 1}
                      </button>
                    ))
                  )}
                </div>

                <div className="mt-2 flex items-center justify-center gap-2 text-xs text-white/60">
                  <span>{t("Left")}</span>
                  <span>·</span>
                  <span>{t("Center")}</span>
                  <span>·</span>
                  <span>{t("Right")}</span>
                </div>
              </div>

              <p className="text-center text-xs text-gray-500">
                {t("Tap the zone where the ball went or was saved.")}
              </p>
            </div>
          )}

          {savingAction && (
            <div className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-blue-50 p-3 text-sm font-semibold text-blue-700">
              <LoaderCircle className="size-4 animate-spin" />
              {t("Saving...")}
            </div>
          )}
        </div>
      )}

      {/* Feedback */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-start gap-2 rounded-lg border p-3 text-sm font-medium ${
            feedback.includes(t("recorded"))
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.includes(t("recorded")) && (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          )}

          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
}

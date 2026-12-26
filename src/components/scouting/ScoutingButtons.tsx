
import { useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";

import type { ShotType, ScoutingAction } from "../../types/scouting";
import { useLanguage } from "../../i18n/LanguageContext";

interface ScoutingButtonsProps {
  onRecord: (
    shotType: ShotType,
    action: ScoutingAction
  ) => Promise<void>;
}

interface ScoutingButtonAction {
  label: string;
  action: ScoutingAction;
  points: number;
}

interface ScoutingSection {
  type: ShotType;
  actions: ScoutingButtonAction[];
}

const sections: ScoutingSection[] = [
  {
    type: "9m",
    actions: [
      { label: "SAVE +3", action: "Save", points: 3 },
      { label: "GOAL -2", action: "Goal", points: -2 },
    ],
  },
  {
    type: "7m",
    actions: [
      { label: "SAVE +4", action: "Save", points: 4 },
      { label: "GOAL -2", action: "Goal", points: -2 },
    ],
  },
  {
    type: "6m",
    actions: [
      { label: "SAVE +4", action: "Save", points: 4 },
      { label: "GOAL -2", action: "Goal", points: -2 },
    ],
  },
  {
    type: "Wing",
    actions: [
      { label: "SAVE +2", action: "Save", points: 2 },
      { label: "GOAL -1", action: "Goal", points: -1 },
    ],
  },
  {
    type: "Fastbreak Pass",
    actions: [
      { label: "SCORES +5", action: "Player Scores", points: 5 },
      { label: "NO SCORE 0", action: "Player Doesn't Score", points: 0 },
      { label: "MISS PASS -2", action: "Miss Pass", points: -2 },
    ],
  },
  {
    type: "Goalkeeper Shot",
    actions: [
      { label: "SCORES +7", action: "Goalkeeper Scores", points: 7 },
      { label: "MISSES -2", action: "Goalkeeper Misses", points: -2 },
    ],
  },
];

export default function ScoutingButtons({
  onRecord,
}: ScoutingButtonsProps) {
  const { t } = useLanguage();

  const [savingAction, setSavingAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  // Prevent duplicate clicks before React updates the state.
  const isSaving = useRef(false);

  const handleRecord = async (
    shotType: ShotType,
    item: ScoutingButtonAction
  ) => {
    if (isSaving.current) return;

    const actionKey = `${shotType}-${item.action}`;

    isSaving.current = true;
    setSavingAction(actionKey);
    setFeedback("");

    try {
      await onRecord(shotType, item.action);

      const pointsText =
        item.points > 0 ? `+${item.points}` : String(item.points);

      setFeedback(
        `${shotType}: ${item.action} (${pointsText}) recorded.`
      );
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Could not save the event."
      );
      } finally {
      // Keep the loading indicator visible for at least 600ms.
      await new Promise((resolve) => setTimeout(resolve, 300));

      isSaving.current = false;
      setSavingAction(null);
    }
  };

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <div
          key={section.type}
          className="rounded-xl border bg-white p-4"
        >
          <h2 className="mb-3 text-lg font-bold">
            {section.type}
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {section.actions.map((item) => {
              const actionKey = `${section.type}-${item.action}`;
              const isThisSaving = savingAction === actionKey;

              return (
                <button
                  key={item.action}
                  type="button"
                  disabled={savingAction !== null}
                  onClick={() => handleRecord(section.type, item)}
                  className={`flex min-h-16 items-center justify-center gap-2 rounded-xl px-3 py-4 font-bold transition active:scale-95 disabled:cursor-wait disabled:opacity-50 ${
                    item.points > 0
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : item.points < 0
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
                    t(item.label)
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700"
        >
          {feedback}
        </p>
      )}
    </div>
  );
}

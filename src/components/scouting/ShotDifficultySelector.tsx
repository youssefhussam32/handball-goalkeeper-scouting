
import type { ShotDifficulty } from "../../types/scouting";
import { useLanguage } from "../../i18n/LanguageContext";

interface ShotDifficultySelectorProps {
  value: ShotDifficulty;
  onChange: (difficulty: ShotDifficulty) => void;
}

const difficulties: {
  value: ShotDifficulty;
  description: string;
  activeClass: string;
}[] = [
  {
    value: "Easy",
    description: "Lower difficulty",
    activeClass: "border-green-500 bg-green-50 text-green-800",
  },
  {
    value: "Medium",
    description: "Normal difficulty",
    activeClass: "border-amber-500 bg-amber-50 text-amber-800",
  },
  {
    value: "Hard",
    description: "Higher difficulty",
    activeClass: "border-red-500 bg-red-50 text-red-800",
  },
];

export default function ShotDifficultySelector({
  value,
  onChange,
}: ShotDifficultySelectorProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-xl border bg-white p-3">
      <div className="mb-3">
        <p className="font-bold text-gray-900">
          {t("Shot Difficulty")}
        </p>

        <p className="text-xs text-gray-500">
          {t("Choose the difficulty of the shot before recording.")}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {difficulties.map((difficulty) => {
          const isSelected = value === difficulty.value;

          return (
            <button
              key={difficulty.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(difficulty.value)}
              className={`rounded-lg border-2 px-2 py-3 text-center transition ${
                isSelected
                  ? difficulty.activeClass
                  : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              <span className="block font-bold">
                {t(difficulty.value)}
              </span>

              <span className="mt-1 block text-[10px]">
                {t(difficulty.description)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

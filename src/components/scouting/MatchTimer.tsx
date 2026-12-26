
import { Play, Pause, RotateCcw } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

interface MatchTimerProps {
  elapsedTime: number;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
}

export default function MatchTimer({
  elapsedTime,
  isRunning,
  onStart,
  onPause,
  onReset,
}: MatchTimerProps) {
  const { t } = useLanguage();
  const totalSeconds = Math.floor(elapsedTime);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  const handleReset = () => {
    if (window.confirm(t("Are you sure you want to reset the timer?"))) {
      onReset();
    }
  };

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">
        {t("Match Time")}
      </p>

      <h1 className="my-4 text-5xl font-bold tabular-nums text-gray-900">
        {String(minutes).padStart(2, "0")}:
        {String(seconds).padStart(2, "0")}
      </h1>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={isRunning ? onPause : onStart}
          className="flex min-h-12 items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 active:scale-95"
        >
          {isRunning ? <Pause size={18} /> : <Play size={18} />}
          {isRunning ? t("Pause") : t("Start")}
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={isRunning || elapsedTime === 0}
          className="flex min-h-12 items-center gap-2 rounded-lg bg-gray-100 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={18} />
          {t("Reset")}
        </button>
      </div>
    </div>
  );
}

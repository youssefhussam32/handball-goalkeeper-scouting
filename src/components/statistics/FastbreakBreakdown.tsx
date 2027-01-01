import InfoCard from "../ui/InfoCard";
import { useLanguage } from "../../i18n/LanguageContext";

interface FastbreakBreakdownProps {
  totalPasses: number;
  playerScores: number;
  playerDoesntScore: number;
  missPass: number;
  unsuccessfulOutcomes: number;
  successRate: string;
  points: number;
  playerPoints: number;
}

export default function FastbreakBreakdown({
  totalPasses,
  playerScores,
  playerDoesntScore,
  missPass,
  unsuccessfulOutcomes,
  successRate,
  points,
  playerPoints,
}: FastbreakBreakdownProps) {
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900">
          {t("Fastbreak Pass Breakdown")}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {t(
            "Goalkeeper outlet pass performance and teammate outcomes."
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoCard
          label="Total Passes"
          value={String(totalPasses)}
        />

        <InfoCard
          label="Player Scores"
          value={String(playerScores)}
        />

        <InfoCard
          label="Player Doesn't Score"
          value={String(playerDoesntScore)}
        />

        <InfoCard
          label="Miss Pass"
          value={String(missPass)}
        />

        <InfoCard
          label="Unsuccessful Outcomes"
          value={String(unsuccessfulOutcomes)}
        />

        <InfoCard
          label="Success Rate"
          value={`${successRate}%`}
        />

        <InfoCard
          label="Fastbreak Points"
          value={`${points > 0 ? "+" : ""}${points}`}
        />

        <InfoCard
          label="Player Points"
          value={`${playerPoints > 0 ? "+" : ""}${playerPoints}`}
        />
      </div>

      <p className="mt-4 text-xs text-gray-500">
        {t(
          "Unsuccessful Outcomes = Player Doesn't Score + Miss Pass. Success Rate = Player Scores ÷ Total Passes × 100."
        )}
      </p>
    </section>
  );
}
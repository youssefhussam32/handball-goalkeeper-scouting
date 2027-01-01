
import InfoCard from "../ui/InfoCard";
import { useLanguage } from "../../i18n/LanguageContext";

type Props = {
  totalPasses: number;
  playerScores: number;
  playerDoesntScore: number;
  missedPasses: number;
  unsuccessfulOutcomes: number;
  successRate: number;
  points: number;
};

export default function DashboardFastbreak({
  totalPasses,
  playerScores,
  playerDoesntScore,
  missedPasses,
  unsuccessfulOutcomes,
  successRate,
  points,
}: Props) {
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          {t("Fastbreak Pass Breakdown")}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {t("Goalkeeper outlet pass performance and teammate outcomes.")}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <InfoCard label="Total Passes" value={String(totalPasses)} />
        <InfoCard label="Player Scores" value={String(playerScores)} />
        <InfoCard
          label="Player Doesn't Score"
          value={String(playerDoesntScore)}
        />
        <InfoCard label="Miss Pass" value={String(missedPasses)} />
        <InfoCard
          label="Unsuccessful Outcomes"
          value={String(unsuccessfulOutcomes)}
        />
        <InfoCard
          label="Success Rate"
          value={`${successRate.toFixed(1)}%`}
        />
        <InfoCard
          label="Fastbreak Points"
          value={`${points > 0 ? "+" : ""}${points}`}
        />
      </div>

      <p className="mt-4 text-xs text-slate-500">
        {t(
          "Unsuccessful Outcomes = Player Doesn't Score + Miss Pass. Success Rate = Player Scores ÷ Total Passes × 100."
        )}
      </p>
    </section>
  );
}

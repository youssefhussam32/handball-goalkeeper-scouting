
import InfoCard from "../ui/InfoCard";
import { useLanguage } from "../../i18n/LanguageContext";

interface GoalkeeperShotBreakdownProps {
  totalShots: number;
  goalsScored: number;
  shotsMissed: number;
  successRate: string;
  points: number;
}

export default function GoalkeeperShotBreakdown({
  totalShots,
  goalsScored,
  shotsMissed,
  successRate,
  points,
}: GoalkeeperShotBreakdownProps) {
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900">
          {t("Goalkeeper Shot Breakdown")}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {t("Direct shooting performance by the goalkeeper.")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoCard
          label="Total Shots"
          value={String(totalShots)}
        />

        <InfoCard
          label="Goals Scored"
          value={String(goalsScored)}
        />

        <InfoCard
          label="Shots Missed"
          value={String(shotsMissed)}
        />

        <InfoCard
          label="Success Rate"
          value={`${successRate}%`}
        />

        <InfoCard
          label="Goalkeeper Shot Points"
          value={`${points > 0 ? "+" : ""}${points}`}
        />
      </div>

      <p className="mt-4 text-xs text-gray-500">
        {t(
          "Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100."
        )}
      </p>
    </section>
  );
}

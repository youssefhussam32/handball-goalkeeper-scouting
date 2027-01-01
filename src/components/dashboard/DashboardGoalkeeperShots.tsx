
import InfoCard from "../ui/InfoCard";
import { useLanguage } from "../../i18n/LanguageContext";

type Props = {
  totalShots: number;
  goalsScored: number;
  shotsMissed: number;
  successRate: number;
  points: number;
};

export default function DashboardGoalkeeperShots({
  totalShots,
  goalsScored,
  shotsMissed,
  successRate,
  points,
}: Props) {
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          {t("Goalkeeper Shot Performance")}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {t("Direct shooting performance by the goalkeeper.")}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <InfoCard label="Total Shots" value={String(totalShots)} />
        <InfoCard label="Goals Scored" value={String(goalsScored)} />
        <InfoCard label="Shots Missed" value={String(shotsMissed)} />
        <InfoCard
          label="Success Rate"
          value={`${successRate.toFixed(1)}%`}
        />
        <InfoCard
          label="Shot Points"
          value={`${points > 0 ? "+" : ""}${points}`}
        />
      </div>

      <p className="mt-4 text-xs text-slate-500">
        {t("Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100.")}
      </p>
    </section>
  );
}

import { Shield } from "lucide-react";
import ComparisonCard from "./ComparisonCard";
import { useLanguage } from "../../i18n/LanguageContext";

type FastbreakStats = {
  fastbreakTotal: number;
  successfulPasses: number;
  unsuccessfulPasses: number;
};

type FastbreakComparisonProps = {
  statisticsA: FastbreakStats;
  statisticsB: FastbreakStats;
};

export default function FastbreakComparison({
  statisticsA,
  statisticsB,
}: FastbreakComparisonProps) {
  const { t } = useLanguage();

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <Shield size={17} className="text-emerald-500" />

        <div>
          <h2 className="text-sm font-semibold text-slate-700">
            {t("Fastbreak pass comparison")}
          </h2>
          <p className="text-xs text-slate-500">
            {t("Outcomes from fastbreak passes in each match.")}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <ComparisonCard
          title="Total passes"
          valueA={statisticsA.fastbreakTotal}
          valueB={statisticsB.fastbreakTotal}
        />

        <ComparisonCard
          title="Player scored"
          valueA={statisticsA.successfulPasses}
          valueB={statisticsB.successfulPasses}
        />

        <ComparisonCard
          title="Unsuccessful outcomes"
          valueA={statisticsA.unsuccessfulPasses}
          valueB={statisticsB.unsuccessfulPasses}
        />
      </div>
    </section>
  );
}
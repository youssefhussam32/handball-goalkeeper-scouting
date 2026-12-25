
import { Target } from "lucide-react";
import ComparisonCard from "./ComparisonCard";

type PerformanceStats = {
  savePercentage: number;
  points: number;
  saves: number;
  goals: number;
  overallSuccessRate: number;
};

type PerformanceOverviewProps = {
  statisticsA: PerformanceStats;
  statisticsB: PerformanceStats;
};

export default function PerformanceOverview({
  statisticsA,
  statisticsB,
}: PerformanceOverviewProps) {
  return (
    <section aria-label="Performance overview">
      <div className="mb-3 flex items-center gap-2">
        <Target size={17} className="text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-700">
          Performance overview
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <ComparisonCard
          title="Overall Success Rate"
          valueA={statisticsA.overallSuccessRate.toFixed(1)}
          valueB={statisticsB.overallSuccessRate.toFixed(1)}
          suffix="%"
        />

        <ComparisonCard
          title="Save percentage"
          valueA={statisticsA.savePercentage.toFixed(1)}
          valueB={statisticsB.savePercentage.toFixed(1)}
          suffix="%"
        />

        <ComparisonCard
          title="Keeper Score"
          valueA={statisticsA.points}
          valueB={statisticsB.points}
        />

        <ComparisonCard
          title="Total saves"
          valueA={statisticsA.saves}
          valueB={statisticsB.saves}
        />

        <ComparisonCard
          title="Goals conceded"
          valueA={statisticsA.goals}
          valueB={statisticsB.goals}
        />
      </div>
    </section>
  );
}

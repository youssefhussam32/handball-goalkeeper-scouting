
import { ArrowLeftRight } from "lucide-react";

import PageHeader from "../ui/PageHeader";

import MatchSelector from "../comparison/MatchSelector";
import PerformanceOverview from "../comparison/PerformanceOverview";
import ShotComparisonCharts from "../comparison/ShotComparisonCharts";
import ShotTypeDetails from "../comparison/ShotTypeDetails";
import MatchDifficultyComparison from "../comparison/MatchDifficultyComparison";
import FastbreakComparison from "../comparison/FastbreakComparison";
import ComparisonExportSection from "../comparison/ComparisonExportSection";
import ComparisonEmptyState from "../comparison/ComparisonEmptyState";
import ComparisonLoading from "../comparison/ComparisonLoading";
import ComparisonHeatmaps from "../comparison/ComparisonHeatmaps";

import { useLanguage } from "../../i18n/LanguageContext";
import { useMatchComparison } from "../../hooks/useMatchComparison";
import { exportComparisonPDF } from "../../utils/exportComparisonPDF";

export default function MatchComparisonPage() {
  const { t } = useLanguage();

  const {
    matches,
    matchAId,
    matchBId,
    keeperAId,
    keeperBId,
    setKeeperAId,
    setKeeperBId,
    handleMatchAChange,
    handleMatchBChange,
    goalkeepersA,
    goalkeepersB,
    eventsA,
    eventsB,
    isLoading,
    error,
    selectedMatchA,
    selectedMatchB,
    selectedKeeperA,
    selectedKeeperB,
    hasBothGoalkeepers,
    statisticsA,
    statisticsB,
    chartData,
  } = useMatchComparison();

  const canCompare =
    hasBothGoalkeepers &&
    selectedKeeperA !== undefined &&
    selectedKeeperB !== undefined;

  const handleExportPDF = () => {
    if (
      !selectedMatchA ||
      !selectedMatchB ||
      !selectedKeeperA ||
      !selectedKeeperB
    ) {
      return;
    }

    exportComparisonPDF({
      selectedMatchA,
      selectedMatchB,
      selectedKeeperA,
      selectedKeeperB,
      statisticsA,
      statisticsB,
      eventsA,
      eventsB,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Match Comparison"
        description="Compare goalkeeper performance across two matches."
      />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t(error)}
        </div>
      )}

      {isLoading ? (
        <ComparisonLoading />
      ) : matches.length === 0 ? (
        <ComparisonEmptyState variant="no-matches" />
      ) : (
        <>
          <section aria-label={t("Choose matches to compare")}>
            <div className="mb-3 flex items-center gap-2">
              <ArrowLeftRight
                size={17}
                className="text-slate-400"
              />

              <h2 className="text-sm font-semibold text-slate-700">
                {t("Choose performances")}
              </h2>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <MatchSelector
                side="A"
                matches={matches}
                matchId={matchAId}
                setMatchId={handleMatchAChange}
                goalkeeperId={keeperAId}
                setGoalkeeperId={setKeeperAId}
                goalkeepers={goalkeepersA}
                selectedMatch={selectedMatchA}
                accent="blue"
              />

              <MatchSelector
                side="B"
                matches={matches}
                matchId={matchBId}
                setMatchId={handleMatchBChange}
                goalkeeperId={keeperBId}
                setGoalkeeperId={setKeeperBId}
                goalkeepers={goalkeepersB}
                selectedMatch={selectedMatchB}
                accent="violet"
              />
            </div>
          </section>

          {canCompare ? (
            <>
              <ComparisonExportSection
                onExport={handleExportPDF}
              />

              <PerformanceOverview
                statisticsA={statisticsA}
                statisticsB={statisticsB}
              />

              <ShotComparisonCharts
                chartData={chartData}
              />

              <ComparisonHeatmaps
                eventsA={eventsA}
                eventsB={eventsB}
                matchALabel={selectedKeeperA.name}
                matchBLabel={selectedKeeperB.name}
              />

              <ShotTypeDetails
                shotStatisticsA={statisticsA.shotStatistics}
                shotStatisticsB={statisticsB.shotStatistics}
                shotOutCountA={statisticsA.shotOutCount}
                shotOutCountB={statisticsB.shotOutCount}
                shotOutPointsA={statisticsA.shotOutPoints}
                shotOutPointsB={statisticsB.shotOutPoints}
              />

              <MatchDifficultyComparison
                statisticsA={statisticsA.difficultyStatistics}
                statisticsB={statisticsB.difficultyStatistics}
              />

              <FastbreakComparison
                statisticsA={statisticsA}
                statisticsB={statisticsB}
              />
            </>
          ) : (
            <ComparisonEmptyState variant="choose-goalkeepers" />
          )}
        </>
      )}
    </div>
  );
}

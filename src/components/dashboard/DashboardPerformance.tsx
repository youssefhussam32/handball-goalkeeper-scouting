
import InfoCard from "../ui/InfoCard";

type Props = {
  savePercentage: number;
  overallSuccessRate: number;
  positiveEvents: number;
  negativeEvents: number;
};

export default function DashboardPerformance({
  savePercentage,
  overallSuccessRate,
  positiveEvents,
  negativeEvents,
}: Props) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <InfoCard
        label="Save Percentage"
        value={`${savePercentage}%`}
      />
      <InfoCard
        label="Overall Success Rate"
        value={`${overallSuccessRate.toFixed(1)}%`}
      />
      <InfoCard
        label="Positive Events"
        value={String(positiveEvents)}
      />
      <InfoCard
        label="Negative Events"
        value={String(negativeEvents)}
      />
    </section>
  );
}

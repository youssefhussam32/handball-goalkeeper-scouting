
import InfoCard from "../ui/InfoCard";

type Props = {
  matchName: string;
  goalkeeperName: string;
  totalPoints: number;
  eventsCount: number;
};

export default function DashboardMatchOverview({
  matchName,
  goalkeeperName,
  totalPoints,
  eventsCount,
}: Props) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <InfoCard label="Match" value={matchName} />
      <InfoCard label="Goalkeeper" value={goalkeeperName} />
      <InfoCard
        label="Keeper Score"
        value={`${totalPoints > 0 ? "+" : ""}${totalPoints}`}
      />
      <InfoCard label="Events recorded" value={String(eventsCount)} />
    </section>
  );
}

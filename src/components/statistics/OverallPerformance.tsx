
import InfoCard from "../ui/InfoCard";
import { useLanguage } from "../../i18n/LanguageContext";

interface OverallPerformanceProps {
  totalPoints: number;
  totalEvents: number;
  overallSuccessRate: string;
  positiveEvents: number;
  negativeEvents: number;
}

export default function OverallPerformance({
  totalPoints,
  totalEvents,
  overallSuccessRate,
  positiveEvents,
  negativeEvents,
}: OverallPerformanceProps) {
  const { t } = useLanguage();

  return (
    <section>
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900">
          {t("Overall Performance")}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {t(
            "Combined performance across defensive saves, fastbreak passes, and goalkeeper shots."
          )}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoCard
          label="Total Points"
          value={`${totalPoints > 0 ? "+" : ""}${totalPoints}`}
        />

        <InfoCard
          label="Total Events"
          value={String(totalEvents)}
        />

        <InfoCard
          label="Overall Success Rate"
          value={`${overallSuccessRate}%`}
        />

        <InfoCard
          label="Positive Events"
          value={String(positiveEvents)}
        />

        <InfoCard
          label="Negative Events"
          value={String(negativeEvents)}
        />
      </div>
    </section>
  );
}

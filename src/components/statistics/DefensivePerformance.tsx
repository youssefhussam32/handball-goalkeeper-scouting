
import InfoCard from "../ui/InfoCard";
import { useLanguage } from "../../i18n/LanguageContext";

interface DefensivePerformanceProps {
  savePercentage: string;
  saves: number;
  goals: number;
}

export default function DefensivePerformance({
  savePercentage,
  saves,
  goals,
}: DefensivePerformanceProps) {
  const { t } = useLanguage();

  return (
    <section>
      <h2 className="mb-4 text-lg font-bold text-gray-900">
        {t("Defensive Performance")}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoCard
          label="Save Percentage"
          value={`${savePercentage}%`}
        />

        <InfoCard
          label="Total Saves"
          value={String(saves)}
        />

        <InfoCard
          label="Goals Conceded"
          value={String(goals)}
        />
      </div>
    </section>
  );
}

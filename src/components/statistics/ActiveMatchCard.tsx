
import { useLanguage } from "../../i18n/LanguageContext";
import type { Match, Goalkeeper } from "../../types/scouting";

interface ActiveMatchCardProps {
  activeMatch: Match | null;
  selectedGoalkeeper: Goalkeeper | null;
}

export default function ActiveMatchCard({
  activeMatch,
  selectedGoalkeeper,
}: ActiveMatchCardProps) {
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border bg-white p-4">
      <p className="text-sm text-gray-500">
        {t("Active Match")}
      </p>

      <h2 className="mt-1 text-lg font-bold text-gray-900">
        {activeMatch?.matchName ?? t("No match selected")}
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        {t("Goalkeeper")}:{" "}
        <strong>
          {selectedGoalkeeper
            ? `${selectedGoalkeeper.name} (#${selectedGoalkeeper.jerseyNumber})`
            : t("None selected")}
        </strong>
      </p>
    </section>
  );
}

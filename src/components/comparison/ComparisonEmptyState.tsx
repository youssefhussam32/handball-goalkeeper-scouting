import { Activity } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

type ComparisonEmptyStateProps = {
  variant: "no-matches" | "choose-goalkeepers";
};

export default function ComparisonEmptyState({
  variant,
}: ComparisonEmptyStateProps) {
  const { t } = useLanguage();

  if (variant === "no-matches") {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Activity size={22} />
        </div>

        <h2 className="mt-4 font-semibold text-slate-900">
          {t("No matches to compare yet")}
        </h2>

        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
          {t(
            "Create a match and record scouting events before comparing goalkeeper performance."
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
      <p className="font-medium text-slate-700">
        {t("Choose a goalkeeper for each match")}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        {t(
          "Both selected matches need a registered goalkeeper to show the comparison."
        )}
      </p>
    </div>
  );
}
import { Download } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

type ComparisonExportSectionProps = {
  onExport: () => void;
};

export default function ComparisonExportSection({
  onExport,
}: ComparisonExportSectionProps) {
  const { t } = useLanguage();

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <h2 className="font-semibold text-slate-900">
          {t("Export Comparison")}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {t("Download the currently selected goalkeeper comparison.")}
        </p>
      </div>

      <button
        type="button"
        onClick={onExport}
        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        <Download size={16} />
        {t("Export PDF")}
      </button>
    </section>
  );
}
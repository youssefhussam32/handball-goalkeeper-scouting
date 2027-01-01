import { useLanguage } from "../../i18n/LanguageContext";

export default function ComparisonLoading() {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
      {t("Loading saved matches...")}
    </div>
  );
}
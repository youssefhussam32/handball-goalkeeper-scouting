import { useLanguage } from "../../i18n/LanguageContext";

type ComparisonCardProps = {
  title: string;
  valueA: string | number;
  valueB: string | number;
  suffix?: string;
};

export default function ComparisonCard({
  title,
  valueA,
  valueB,
  suffix = "",
}: ComparisonCardProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm font-semibold text-slate-600">{t(title)}</p>

      <div className="mt-4 grid grid-cols-2 divide-x divide-slate-100">
        <div className="pr-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            {t("Match A")}
          </p>

          <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
            {valueA}{suffix}
          </p>
        </div>

        <div className="pl-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            {t("Match B")}
          </p>

          <p className="mt-1.5 text-2xl font-bold tabular-nums text-slate-900">
            {valueB}{suffix}
          </p>
        </div>
      </div>
    </div>
  );
}
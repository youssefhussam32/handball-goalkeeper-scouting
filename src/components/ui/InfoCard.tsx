import { useLanguage } from "../../i18n/LanguageContext";

type InfoCardProps = {
  label: string;
  value: string;
};

export default function InfoCard({ label, value }: InfoCardProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{t(label)}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{t(value)}</p>
    </div>
  );
}

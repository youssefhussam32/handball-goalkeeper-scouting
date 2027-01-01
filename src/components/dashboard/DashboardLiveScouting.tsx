
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

type Props = {
  isRunning: boolean;
};

export default function DashboardLiveScouting({ isRunning }: Props) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {t("Live Scouting")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {isRunning
              ? t("The match timer is running.")
              : t("The match timer is paused.")}
          </p>
        </div>

        <button
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          onClick={() => navigate("/live-scouting")}
          type="button"
        >
          {t("Open scouting")}
        </button>
      </div>
    </section>
  );
}

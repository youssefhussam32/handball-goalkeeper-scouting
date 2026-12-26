import { useLanguage } from "../../i18n/LanguageContext";

type ShotTypeStat = {
  type: string;
  saves: number;
  goals: number;
  attempts: number;
  savePercentage: number;
};

type ShotTypeDetailsProps = {
  shotStatisticsA: ShotTypeStat[];
  shotStatisticsB: ShotTypeStat[];
};

const shotTypes = ["9m", "7m", "6m", "Wing"];

export default function ShotTypeDetails({
  shotStatisticsA,
  shotStatisticsB,
}: ShotTypeDetailsProps) {
  const { t } = useLanguage();

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-800">
          {t("Shot type details")}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {t("Saves, goals, and save rate for each shooting position.")}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th
                rowSpan={2}
                className="px-5 py-3 text-left font-semibold text-slate-600"
              >
                {t("Shot type")}
              </th>

              <th
                colSpan={3}
                className="px-3 py-3 text-center font-semibold text-blue-600"
              >
                {t("Match A")}
              </th>

              <th
                colSpan={3}
                className="px-3 py-3 text-center font-semibold text-violet-600"
              >
                {t("Match B")}
              </th>
            </tr>

            <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
              <th className="px-3 py-2 text-center">{t("Saves")}</th>
              <th className="px-3 py-2 text-center">{t("Goals")}</th>
              <th className="px-3 py-2 text-center">{t("Save %")}</th>

              <th className="px-3 py-2 text-center">{t("Saves")}</th>
              <th className="px-3 py-2 text-center">{t("Goals")}</th>
              <th className="px-3 py-2 text-center">{t("Save %")}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {shotTypes.map((type) => {
              const statsA = shotStatisticsA.find(
                (stat) => stat.type === type,
              );

              const statsB = shotStatisticsB.find(
                (stat) => stat.type === type,
              );

              return (
                <tr key={type} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-700">
                    {type}
                  </td>

                  <td className="px-3 py-3 text-center font-medium text-slate-700">
                    {statsA?.saves ?? 0}
                  </td>

                  <td className="px-3 py-3 text-center text-slate-700">
                    {statsA?.goals ?? 0}
                  </td>

                  <td className="px-3 py-3 text-center font-semibold text-blue-600">
                    {(statsA?.savePercentage ?? 0).toFixed(1)}%
                  </td>

                  <td className="px-3 py-3 text-center font-medium text-slate-700">
                    {statsB?.saves ?? 0}
                  </td>

                  <td className="px-3 py-3 text-center text-slate-700">
                    {statsB?.goals ?? 0}
                  </td>

                  <td className="px-3 py-3 text-center font-semibold text-violet-600">
                    {(statsB?.savePercentage ?? 0).toFixed(1)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
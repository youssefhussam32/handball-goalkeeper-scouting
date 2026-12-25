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
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5">
        <h2 className="text-sm font-semibold text-slate-800">
          Shot type details
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Saves, goals, and save rate for each shooting position.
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
                Shot type
              </th>

              <th
                colSpan={3}
                className="px-3 py-3 text-center font-semibold text-blue-600"
              >
                Match A
              </th>

              <th
                colSpan={3}
                className="px-3 py-3 text-center font-semibold text-violet-600"
              >
                Match B
              </th>
            </tr>

            <tr className="border-b border-slate-100 bg-slate-50 text-xs text-slate-500">
              <th className="px-3 py-2 text-center">Saves</th>
              <th className="px-3 py-2 text-center">Goals</th>
              <th className="px-3 py-2 text-center">Save %</th>

              <th className="px-3 py-2 text-center">Saves</th>
              <th className="px-3 py-2 text-center">Goals</th>
              <th className="px-3 py-2 text-center">Save %</th>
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

import { Activity } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ChartData = {
  type: string;
  matchASaves: number;
  matchBSaves: number;
  matchAGoals: number;
  matchBGoals: number;
};

type ShotComparisonChartsProps = {
  chartData: ChartData[];
};

export default function ShotComparisonCharts({
  chartData,
}: ShotComparisonChartsProps) {
  const { t } = useLanguage();

  return (
    <section aria-label={t("Shot type charts")}>
      <div className="mb-3 flex items-center gap-2">
        <Activity size={17} className="text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-700">
          {t("Shot breakdown")}
        </h2>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Saves Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3">
            <h3 className="font-semibold text-slate-900">
              {t("Saves by shot type")}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {t("Compare stops across each shooting position.")}
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="type"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  dy={8}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />

                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: "#e2e8f0",
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
                  }}
                />

                <Legend
                  verticalAlign="top"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                />

                <Bar
                  dataKey="matchASaves"
                  name={t("Match A")}
                  fill="#3b82f6"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={36}
                />

                <Bar
                  dataKey="matchBSaves"
                  name={t("Match B")}
                  fill="#8b5cf6"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Goals Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3">
            <h3 className="font-semibold text-slate-900">
              {t("Goals by shot type")}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {t("Compare goals conceded from each position.")}
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="type"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  dy={8}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />

                <Tooltip
                  cursor={{ fill: "#f8fafc" }}
                  contentStyle={{
                    borderRadius: 12,
                    borderColor: "#e2e8f0",
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
                  }}
                />

                <Legend
                  verticalAlign="top"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                />

                <Bar
                  dataKey="matchAGoals"
                  name={t("Match A")}
                  fill="#3b82f6"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={36}
                />

                <Bar
                  dataKey="matchBGoals"
                  name={t("Match B")}
                  fill="#8b5cf6"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

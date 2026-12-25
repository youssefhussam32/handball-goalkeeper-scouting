
import {
  BarChart3,
  ChartColumn,
  ClipboardList,
  FileSpreadsheet,
  GitCompareArrows,
  History,
  LayoutDashboard,
  Radio,
  type LucideIcon,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigationItems: {
  to: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { to: "/match-info", label: "Match Info", icon: ClipboardList },
  { to: "/match-history", label: "Match History", icon: History },
  { to: "/live-scouting", label: "Live Scouting", icon: Radio },
  { to: "/statistics", label: "Statistics", icon: BarChart3 },
  {
    to: "/shot-type-analysis",
    label: "Shot Type Analysis",
    icon: ChartColumn,
  },
  {
    to: "/match-comparison",
    label: "Match Comparison",
    icon: GitCompareArrows,
  },
  {
    to: "/match-reports",
    label: "Match Reports",
    icon: FileSpreadsheet,
  },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

export default function Sidebar() {
  return (
    <aside className="w-full shrink-0 border-b border-slate-200 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex items-center gap-3 px-5 py-4 md:px-6 md:py-7">
        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-200">
          <Radio size={20} strokeWidth={2.2} />
        </div>

        <div>
          <p className="text-sm font-bold tracking-wide text-slate-900">
            COURTSIDE
          </p>
          <p className="text-xs text-slate-500">Handball scouting</p>
        </div>
      </div>

      <nav aria-label="Main navigation" className="px-3 pb-3 md:px-4 md:pt-5">
        <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 md:block">
          Workspace
        </p>

        <ul className="flex gap-1 overflow-x-auto md:flex-col">
          {navigationItems.map(({ to, label, icon: Icon }) => (
            <li className="shrink-0 md:shrink" key={to}>
              <NavLink
                to={to}
                end={to === "/match-info"}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors md:w-full ${
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                <Icon aria-hidden="true" size={18} strokeWidth={1.9} />

                {label}

                {to === "/live-scouting" && (
                  <span
                    aria-label="Live"
                    className="ml-auto hidden size-2 rounded-full bg-emerald-500 md:block"
                  />
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-5 mb-5 mt-4 hidden rounded-xl bg-slate-50 p-4 md:block">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <p className="text-xs font-semibold text-slate-700">
            Match session
          </p>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Your scouting events are saved on this device.
        </p>
      </div>
    </aside>
  );
}

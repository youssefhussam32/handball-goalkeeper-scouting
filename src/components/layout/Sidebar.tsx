import {
  Award,
  BarChart3,
  ChartColumn,
  ClipboardList,
  FileSpreadsheet,
  GitCompareArrows,
  History,
  Languages,
  LayoutDashboard,
  Radio,
  type LucideIcon,
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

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
    to: "/goalkeeper-rankings",
    label: "Goalkeeper Rankings",
    icon: Award,
  },
  {
    to: "/match-reports",
    label: "Match Reports",
    icon: FileSpreadsheet,
  },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

export default function Sidebar() {
  const { language, t, toggleLanguage, direction } = useLanguage();

  return (
    <aside
      className={`custom-sidebar-scrollbar flex w-full shrink-0 flex-col overflow-y-auto border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 ${
        direction === "rtl" ? "md:border-l" : "md:border-r"
      }`}
    >
      {/* Logo */}
      <div className="flex shrink-0 items-center gap-3 px-5 py-4 md:px-6 md:py-7">
        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl">
          <img
            src="/logo.png"
            alt="Handball Scouting Logo"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="min-w-0">
          <p className="bg-gradient-to-r from-[#174a91] to-[#c51e40] bg-clip-text text-sm font-black uppercase tracking-wider text-transparent">
            {t("Handball scouting")}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label={t("Main navigation")}
        className="shrink-0 px-3 pb-3 md:px-4 md:pt-5"
      >
        <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 md:block">
          {t("Workspace")}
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
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`
                }
              >
                <Icon aria-hidden="true" size={18} strokeWidth={1.9} />

                {t(label)}

                {to === "/live-scouting" && (
                  <span
                    aria-label={t("Live")}
                    className="ml-auto hidden size-2 rounded-full bg-emerald-500 md:block"
                  />
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Session Information */}
      <div className="mx-5 mb-5 mt-4 hidden shrink-0 rounded-xl border border-blue-100 bg-blue-50 p-4 md:block">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />

          <p className="text-xs font-semibold text-blue-900">
            {t("Match session")}
          </p>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-blue-700">
          {t("Your scouting events are saved on this device.")}
        </p>
      </div>

      {/* Language Switch */}
      <div className="mt-auto shrink-0 px-4 pb-5 pt-3">
        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={
            language === "en"
              ? "Switch language to Arabic"
              : "Switch language to English"
          }
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
        >
          <Languages size={17} />
          {language === "en" ? "العربية" : "English"}
        </button>
      </div>
    </aside>
  );
}
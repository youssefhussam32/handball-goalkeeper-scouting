
import { Outlet } from "react-router-dom";
import { ScoutingProvider } from "../scouting/ScoutingProvider";
import { LanguageProvider, useLanguage } from "../../i18n/LanguageContext";
import Sidebar from "./Sidebar";

export default function AppLayout() {
  return (
    <LanguageProvider>
      <ScoutingProvider>
        <AppLayoutContent />
      </ScoutingProvider>
    </LanguageProvider>
  );
}

function AppLayoutContent() {
  const { direction } = useLanguage();

  return (
    <div
      dir={direction}
      className="min-h-screen bg-slate-50 md:flex"
    >
      <div className="shrink-0 md:sticky md:top-0 md:h-screen">
        <Sidebar />
      </div>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

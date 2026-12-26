import { useLanguage } from "../../i18n/LanguageContext";

type PageHeaderProps = {
  title: string;
  description: string;
};

export default function PageHeader({ title, description }: PageHeaderProps) {
  const { t } = useLanguage();

  return (
 
<header className="relative isolate mb-7 overflow-hidden rounded-3xl border border-slate-200/20 bg-[#061329] shadow-xl shadow-blue-950/25">

  {/* Deep background */}
  <div className="absolute inset-0 -z-30 bg-[#061329]" />
  <div className="absolute inset-0 -z-20 bg-gradient-to-br from-[#102f67] via-[#0a1e43] to-[#071329]" />

  {/* Blue diagonal panel */}
  <div
    className="absolute inset-0 -z-10 bg-gradient-to-br from-[#1e55a1]/80 to-transparent"
    style={{ clipPath: "polygon(0 0, 58% 0, 38% 100%, 0 100%)" }}
  />

  {/* Red diagonal panel */}
  <div
    className="absolute inset-0 -z-10 bg-gradient-to-br from-[#e11d48] via-[#a30f35] to-[#5f102a]"
    style={{ clipPath: "polygon(78% 0, 100% 0, 100% 100%, 55% 100%)" }}
  />

  {/* Diagonal highlight */}
  <div
    className="absolute inset-0 -z-10 bg-white/[0.06]"
    style={{ clipPath: "polygon(74% 0, 78% 0, 55% 100%, 51% 100%)" }}
  />

  {/* Light effects */}
  <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-blue-400/20 blur-[90px]" />
  <div className="pointer-events-none absolute -bottom-28 -right-12 h-72 w-72 rounded-full bg-red-500/20 blur-[100px]" />

  {/* Background watermark */}
  <div className="pointer-events-none absolute -bottom-10 -right-2 select-none text-[140px] font-black italic leading-none tracking-tighter text-white/[0.045] sm:text-[190px]">
    01
  </div>

  {/* Geometric decorations */}
  <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
  <div className="pointer-events-none absolute -right-8 -top-16 h-60 w-60 rounded-full border border-white/10" />
  <div className="pointer-events-none absolute right-0 top-0 h-44 w-44 rounded-full border border-white/10" />

  {/* Subtle grid */}
  <div
    className="pointer-events-none absolute inset-0 opacity-[0.045]"
    style={{
      backgroundImage:
        "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
      backgroundSize: "30px 30px",
    }}
  />

  {/* Top accent */}
  <div className="absolute left-0 top-0 h-[3px] w-full bg-gradient-to-r from-blue-400 via-white/80 to-red-500" />

  {/* Main content */}
  <div className="relative px-6 py-8 text-center sm:px-10 sm:py-10">

    {/* Title frame */}
    <div className="relative mx-auto max-w-5xl">

      <div className="absolute -left-5 top-0 hidden h-full w-1 rounded-full bg-gradient-to-b from-blue-400 via-white/40 to-transparent sm:block" />

      <h1 className="text-3xl font-black leading-tight tracking-tight text-white drop-shadow-2xl sm:text-4xl md:text-5xl">
        {t(title)}
      </h1>

      <div className="absolute -right-5 top-0 hidden h-full w-1 rounded-full bg-gradient-to-b from-red-400 via-white/40 to-transparent sm:block" />

    </div>

    {/* Description */}
    <p className="mx-auto mt-3 max-w-2xl text-xs font-medium leading-6 text-blue-100/80 sm:text-sm sm:leading-7">
      {t(description)}
    </p>

    {/* Premium separator */}
    <div className="mx-auto mt-5 flex w-48 items-center gap-2">
      <div className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-transparent to-blue-400" />
      <div className="h-2.5 w-2.5 rotate-45 border-2 border-blue-300 bg-blue-500 shadow-[0_0_12px_#60a5fa]" />
      <div className="h-[3px] w-10 rounded-full bg-white shadow-sm" />
      <div className="h-2.5 w-2.5 rotate-45 border-2 border-red-300 bg-red-500 shadow-[0_0_12px_#fb7185]" />
      <div className="h-[2px] flex-1 rounded-full bg-gradient-to-l from-transparent to-red-400" />
    </div>

  </div>

  {/* Bottom decorative bands */}
  <div className="relative flex h-1.5">
    <div className="w-[45%] bg-gradient-to-r from-blue-950 via-blue-500 to-blue-300" />
    <div className="w-[10%] bg-white" />
    <div className="w-[45%] bg-gradient-to-r from-red-300 via-red-600 to-red-950" />
  </div>

</header>

  );
}

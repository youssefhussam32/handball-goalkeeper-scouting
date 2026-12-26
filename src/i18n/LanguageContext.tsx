import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Language = "en" | "ar";



const arabicTranslations: Record<string, string> = {
  // Navigation
  "Handball scouting": "استكشاف كرة اليد",
  Workspace: "مساحة العمل",
  "Match Info": "معلومات المباراة",
  "Match History": "سجل المباريات",
  "Live Scouting": "الرصد المباشر",
  Statistics: "الإحصائيات",
  "Shot Type Analysis": "تحليل أنواع التسديد",
  "Match Comparison": "مقارنة المباريات",
  "Match Reports": "تقارير المباريات",
  Dashboard: "لوحة المعلومات",
  Live: "مباشر",
  "Main navigation": "التنقل الرئيسي",
  "Match session": "جلسة المباراة",
  "Your scouting events are saved on this device.": "تُحفظ أحداث الرصد على هذا الجهاز.",

  // Performance Overview
  "Performance overview": "نظرة عامة على الأداء",
  "Overall Success Rate": "معدل النجاح الإجمالي",
  "Save percentage": "نسبة التصديات",
  "Keeper Score": "نقاط حارس المرمى",
  "Total saves": "إجمالي التصديات",
  "Goals conceded": "الأهداف المستقبلة",
  "Total Points": "إجمالي النقاط",
  "Total Events": "إجمالي الأحداث",
  "Positive Events": "الأحداث الإيجابية",
  "Negative Events": "الأحداث السلبية",
  "Overall Performance": "الأداء الإجمالي",
  "Combined performance across defensive saves, fastbreak passes, and goalkeeper shots.": "الأداء الإجمالي للتصديات الدفاعية وتمريرات الهجمة السريعة وتسديدات حارس المرمى.",
  "Defensive Performance": "الأداء الدفاعي",
  "Performance Summary": "ملخص الأداء",
  Performance: "الأداء",
  Metric: "المقياس",
  Value: "القيمة",

  // Shot Type Analysis
  "Shot Type": "نوع التسديدة",
  Attempts: "المحاولات",
  Saves: "التصديات",
  Goals: "الأهداف",
  Points: "النقاط",
  "Save %": "نسبة التصدي",
  "Shot breakdown": "تفصيل التسديدات",
  "Shot type details": "تفاصيل أنواع التسديد",
  "Saves, goals, and save rate for each shooting position.": "التصديات والأهداف ونسبة التصدي لكل موقع تسديد.",
  "Saves by shot type": "التصديات حسب نوع التسديدة",
  "Compare stops across each shooting position.": "قارن التصديات حسب مواقع التسديد.",
  "Goals by shot type": "الأهداف حسب نوع التسديدة",
  "Compare goals conceded from each position.": "قارن الأهداف المستقبلة من كل موقع.",
  "Shot type charts": "رسوم بيانية لأنواع التسديد",
  "Shot Type Breakdown": "تفصيل أنواع التسديد",
  "Save Percentage by Shot Type": "نسبة التصديات حسب نوع التسديدة",
  "Saves vs Goals": "التصديات مقابل الأهداف",
  "Total Shots": "إجمالي التسديدات",
  "Total Shots Faced": "إجمالي التسديدات التي واجهها",
  "Shots Missed": "التسديدات الضائعة",
  "Shot Points": "نقاط التسديد",
  "Save Percentage": "نسبة التصديات",
  saves: "تصديات",
  attempts: "محاولات",

  // Fastbreak
  "Total Passes": "إجمالي التمريرات",
  "Player Scores": "أهداف اللاعب",
  "Player scored": "سجل اللاعب هدفًا",
  "Player Doesn't Score": "لم يسجل اللاعب",
  "Player Doesn't Score and Miss Pass are reported separately because they represent different outcomes.": "يتم عرض عدم تسجيل اللاعب والتمريرة الضائعة بشكل منفصل لأنهما يمثلان نتيجتين مختلفتين.",
  "Miss Pass": "تمريرة ضائعة",
  "Unsuccessful Outcomes": "النتائج غير الناجحة",
  "Success Rate": "معدل النجاح",
  "Fastbreak Points": "نقاط الهجمة السريعة",
  "Fastbreak pass comparison": "مقارنة تمريرات الهجمة السريعة",
  "Outcomes from fastbreak passes in each match.": "نتائج تمريرات الهجمة السريعة في كل مباراة.",
  "Fastbreak Success Rate": "معدل نجاح الهجمة السريعة",
  "Total Fastbreak Passes": "إجمالي تمريرات الهجمة السريعة",
  "Fastbreak Passes": "تمريرات الهجمة السريعة",
  "Fastbreak Pass Analysis": "تحليل تمريرات الهجمة السريعة",
  "Fastbreak Pass Breakdown": "تفصيل تمريرات الهجمة السريعة",
  "Goalkeeper outlet pass performance and teammate outcomes.": "أداء تمريرات حارس المرمى ونتائج زملائه.",
  "Unsuccessful Outcomes = Player Doesn't Score + Miss Pass. Success Rate = Player Scores ÷ Total Passes × 100.": "النتائج غير الناجحة = لم يسجل اللاعب + تمريرة ضائعة. معدل النجاح = أهداف اللاعب ÷ إجمالي التمريرات × ١٠٠.",

  // Match Comparison
  "First performance": "الأداء الأول",
  "Second performance": "الأداء الثاني",
  Match: "المباراة",
  Goalkeeper: "حارس المرمى",
  "No goalkeepers available": "لا يوجد حراس مرمى",
  "Match A": "المباراة أ",
  "Match B": "المباراة ب",
  "Compare goalkeeper performance across two matches.": "قارن أداء حارس المرمى بين مباراتين.",
  "Choose matches to compare": "اختر المباريات للمقارنة",
  "Export Comparison": "تصدير المقارنة",
  "Select two matches and goalkeepers to compare their performance.": "اختر مباراتين وحارسي مرمى لمقارنة أدائهما.",
  "Select Match A": "اختر المباراة أ",
  "Select Match B": "اختر المباراة ب",
  "Choose performances": "اختر الأداء",
  "Download the currently selected goalkeeper comparison.": "نزّل مقارنة حارس المرمى المحددة حاليًا.",
  "Export PDF": "تصدير PDF",
  "Choose a goalkeeper for each match": "اختر حارس مرمى لكل مباراة",
  "Both selected matches need a registered goalkeeper to show the comparison.": "تحتاج كلتا المباراتين إلى حارس مرمى مسجل لعرض المقارنة.",
  "No matches to compare yet": "لا توجد مباريات للمقارنة بعد",
  "Create a match and record scouting events before comparing goalkeeper performance.": "أنشئ مباراة وسجّل أحداث الرصد قبل مقارنة أداء حراس المرمى.",
  "First Half": "الشوط الأول",
  "Second Half": "الشوط الثاني",
  "1st Half": "الشوط الأول",
  "2nd Half": "الشوط الثاني",

  // Match Information
  "Active Match": "المباراة النشطة",
  "No match selected": "لم يتم اختيار مباراة",
  "No competition": "لا توجد بطولة",
  "None selected": "لم يتم الاختيار",
  "Create matches and register goalkeepers.": "أنشئ المباريات وسجّل حراس المرمى.",
  "Match Details": "تفاصيل المباراة",
  "Match Name *": "اسم المباراة *",
  Competition: "البطولة",
  "Match Date *": "تاريخ المباراة *",
  Venue: "الملعب",
  "Home Team *": "الفريق المستضيف *",
  "Away Team *": "الفريق الضيف *",
  "Add New Goalkeepers": "إضافة حراس مرمى جدد",
  "Register goalkeepers who are not already in your records.": "سجّل حراس المرمى غير الموجودين بالفعل في سجلاتك.",
  "Add Goalkeeper": "إضافة حارس مرمى",
  Name: "الاسم",
  "Jersey Number": "رقم القميص",
  Remove: "إزالة",
  "Save Match Information": "حفظ معلومات المباراة",
  "Pause the match before creating another": "أوقف المباراة قبل إنشاء مباراة أخرى",
  "Saving...": "جارٍ الحفظ...",
  "Existing Goalkeepers": "حراس المرمى الحاليون",
  "Select previously registered goalkeepers for this match.": "اختر حراس المرمى المسجلين مسبقًا لهذه المباراة.",
  Selected: "تم الاختيار",
  "Search goalkeeper name or jersey number...": "ابحث باسم حارس المرمى أو رقم القميص...",
  "No existing goalkeepers": "لا يوجد حراس مرمى مسجلون",
  "Register your first goalkeeper above.": "سجّل أول حارس مرمى أعلاه.",
  "No goalkeepers match your search.": "لا يوجد حراس مرمى يطابقون بحثك.",
  "Current Active Match": "المباراة النشطة الحالية",
  "registered goalkeeper(s)": "حارس مرمى مسجل",
  "Match and goalkeepers saved successfully.": "تم حفظ المباراة وحراس المرمى بنجاح.",
  "Could not load existing goalkeepers.": "تعذّر تحميل حراس المرمى الحاليين.",
  "Could not delete goalkeeper.": "تعذّر حذف حارس المرمى.",
  "Pause the match timer before creating another match.": "أوقف مؤقت المباراة قبل إنشاء مباراة أخرى.",
  "Complete or remove every partially filled goalkeeper row.": "أكمل أو احذف كل صف غير مكتمل لحارس مرمى.",
  "Select at least one existing goalkeeper or add a new one.": "اختر حارس مرمى مسجلًا واحدًا على الأقل أو أضف حارسًا جديدًا.",
  "One or more selected goalkeepers are no longer available.": "لم يعد واحد أو أكثر من حراس المرمى المحددين متاحًا.",
  "Could not load the saved match.": "تعذّر تحميل المباراة المحفوظة.",
  "Something went wrong while saving.": "حدث خطأ أثناء الحفظ.",
  "e.g. League Match 1": "مثال: مباراة الدوري 1",
  "e.g. Premier League": "مثال: الدوري الممتاز",
  "e.g. Cairo Stadium": "مثال: استاد القاهرة",
  "Home team": "الفريق المستضيف",
  "Away team": "الفريق الضيف",
  "Goalkeeper name": "اسم حارس المرمى",
  "e.g. 16": "مثال: ١٦",

  // Match History
  "Match History Management": "إدارة سجل المباريات",
  "Manage all previously saved scouting sessions.": "إدارة جميع جلسات الرصد المحفوظة سابقًا.",
  "Delete All History": "حذف السجل بالكامل",
  "Deleting...": "جارٍ الحذف...",
  "Pause the match timer before deleting match history.": "أوقف مؤقت المباراة قبل حذف سجل المباريات.",
  "Manage your previous matches, switch between sessions, and delete saved records.": "أدر مبارياتك السابقة، وانتقل بينها، واحذف السجلات المحفوظة.",
  "All match history was deleted successfully.": "تم حذف سجل المباريات بالكامل بنجاح.",
  "Could not delete match history.": "تعذّر حذف سجل المباريات.",
  "View, switch, and delete previously created matches.": "اعرض المباريات السابقة، وانتقل بينها أو احذفها.",
  "Pause the match timer before switching or deleting matches.": "أوقف مؤقت المباراة قبل الانتقال بين المباريات أو حذفها.",
  "Loading matches...": "جارٍ تحميل المباريات...",
  "No matches saved yet. Create your first match above.": "لا توجد مباريات محفوظة بعد. أنشئ أول مباراة أعلاه.",
  "Currently selected": "المحدد حاليًا",
  "Switching...": "جارٍ التبديل...",
  "Select Match": "اختيار المباراة",
  Delete: "حذف",
  "Could not load match history.": "تعذّر تحميل سجل المباريات.",
  "Could not switch matches.": "تعذّر التبديل بين المباريات.",
  "Could not delete match.": "تعذّر حذف المباراة.",

  // Dashboard
  "Your live match at a glance.": "نظرة سريعة على مباراتك الحالية.",
  "Events recorded": "الأحداث المسجلة",
  "Goalkeeper Shot Performance": "أداء تسديدات حارس المرمى",
  "Direct shooting performance by the goalkeeper.": "أداء التسديد المباشر لحارس المرمى.",
  "Goals Scored": "الأهداف المسجلة",
  "Success Rate = Goals Scored ÷ Total Goalkeeper Shots × 100.": "معدل النجاح = الأهداف المسجلة ÷ إجمالي تسديدات حارس المرمى × ١٠٠.",
  "The match timer is running.": "مؤقت المباراة يعمل.",
  "The match timer is paused.": "مؤقت المباراة متوقف مؤقتًا.",
  "Open scouting": "فتح الرصد",
  "Recent Activity": "النشاط الأخير",
  "No scouting events recorded yet.": "لم يتم تسجيل أحداث رصد بعد.",
  Action: "الإجراء",
  "Performance analysis for the selected goalkeeper.": "تحليل أداء حارس المرمى المحدد.",

  // Reports and Statistics
  "Goalkeeper Shot Points": "نقاط تسديدات حارس المرمى",
  "Detailed goalkeeper performance analysis by shot type.": "تحليل مفصل لأداء حارس المرمى حسب نوع التسديدة.",
  "Generate and export detailed goalkeeper performance reports.": "أنشئ وصدّر تقارير مفصلة عن أداء حارس المرمى.",
  "Select a match and goalkeeper to generate a report.": "اختر مباراة وحارس مرمى لإنشاء تقرير.",
  "Goalkeeper Shot Analysis": "تحليل تسديدات حارس المرمى",
  "Scouting Event Log": "سجل أحداث الرصد",
  "No scouting events recorded for this goalkeeper.": "لم يتم تسجيل أحداث رصد لحارس المرمى هذا.",
  "Statistics for the selected goalkeeper.": "إحصائيات حارس المرمى المحدد.",
  "No.": "رقم",
  Half: "الشوط",
  Time: "الوقت",
  Event: "الحدث",
  "Recent Events": "الأحداث الأخيرة",
  "Undo Last": "التراجع عن الأخير",
  "No events recorded yet.": "لم يتم تسجيل أحداث بعد.",
  "Record Event": "تسجيل حدث",
  "Select the action. Points and time are recorded automatically.": "اختر الإجراء. تُسجّل النقاط والوقت تلقائيًا.",
  "Scouting buttons will be available after selecting a goalkeeper.": "ستتوفر أزرار الرصد بعد اختيار حارس المرمى.",
  "Total Scouting Events": "إجمالي أحداث الرصد",
  "Goalkeeper Shots": "تسديدات حارس المرمى",
  "Goalkeeper Goals Scored": "أهداف حارس المرمى المسجلة",
  "Goalkeeper Shots Missed": "تسديدات حارس المرمى الضائعة",
  "Goalkeeper Shot Success Rate": "معدل نجاح تسديدات حارس المرمى",
  "Report Selection": "اختيار التقرير",
  "Choose a match and goalkeeper to prepare the report.": "اختر مباراة وحارس مرمى لإعداد التقرير.",
  "Loading saved matches...": "جارٍ تحميل المباريات المحفوظة...",
  "Loading scouting events...": "جارٍ تحميل أحداث الرصد...",
  "No matches available": "لا توجد مباريات متاحة",
  "Create a match and record scouting events before generating a report.": "أنشئ مباراة وسجّل أحداث الرصد قبل إنشاء التقرير.",
  "This match has no registered goalkeepers. Add a goalkeeper from Match Info before generating a report.": "لا يوجد حراس مرمى مسجلون لهذه المباراة. أضف حارسًا من صفحة معلومات المباراة قبل إنشاء التقرير.",
  "Export Match Report": "تصدير تقرير المباراة",
  "Download the complete goalkeeper performance report as a PDF.": "حمّل تقريرًا كاملًا عن أداء حارس المرمى بصيغة PDF.",
  "The PDF includes match information, performance summary, shot type analysis, fastbreak analysis, goalkeeper shot analysis, and the detailed scouting event log.": "يتضمن ملف PDF معلومات المباراة وملخص الأداء وتحليل أنواع التسديد وتحليل الهجمة السريعة وتحليل تسديدات حارس المرمى وسجل أحداث الرصد التفصيلي.",
  "Performance Overview": "نظرة عامة على الأداء",
  "Detailed Scouting Events": "أحداث الرصد التفصيلية",
  "Match Information": "معلومات المباراة",
  "Goalkeeper Match Report": "تقرير مباراة حارس المرمى",
  "Goalkeeper Match Comparison": "مقارنة مباريات حارس المرمى",
  "Goalkeeper match report": "تقرير مباراة حارس المرمى",

  // Live Scouting
  "Live Goalkeeper Scouting": "رصد حارس المرمى مباشرة",
  "Record goalkeeper performance during the match.": "سجّل أداء حارس المرمى أثناء المباراة.",
  "No goalkeepers registered": "لم يتم تسجيل حراس مرمى",
  "Currently scouting:": "الرصد الحالي:",
  "Create a match and register at least one goalkeeper in Match Info before starting live scouting.": "أنشئ مباراة وسجّل حارس مرمى واحدًا على الأقل في معلومات المباراة قبل بدء الرصد المباشر.",
  "Goalkeeper Total Points": "إجمالي نقاط حارس المرمى",
  "Current Half": "الشوط الحالي",
  "Start Second Half": "بدء الشوط الثاني",
  "Select Goalkeeper": "اختر حارس المرمى",
  "Match Time": "وقت المباراة",
  Pause: "إيقاف مؤقت",
  Start: "بدء",
  Reset: "إعادة ضبط",

  // Confirmations and Alerts
  "Are you sure you want to reset the timer?": "هل أنت متأكد أنك تريد إعادة ضبط المؤقت؟",
  "Are you sure you want to delete ALL match history?": "هل أنت متأكد أنك تريد حذف سجل المباريات بالكامل؟",
  "This will permanently delete every saved match, goalkeeper, and scouting event.": "سيؤدي ذلك إلى حذف جميع المباريات وحراس المرمى وأحداث الرصد المحفوظة نهائيًا.",
  "All goalkeepers and scouting events belonging to this match will also be deleted.": "سيتم أيضًا حذف جميع حراس المرمى وأحداث الرصد المرتبطة بهذه المباراة.",
  "Are you sure you want to delete": "هل أنت متأكد أنك تريد حذف",
  "was deleted successfully.": "تم حذفه بنجاح.",
  "is now the active match.": "هي الآن المباراة النشطة.",
  "Please select a match.": "يرجى اختيار مباراة.",
  "Permanently delete": "حذف نهائيًا",
  "This goalkeeper has": "لدى حارس المرمى هذا",
  "record(s) across previous matches.": "سجلًا عبر المباريات السابقة.",
  "All these records and their associated scouting events will be permanently deleted. This action cannot be undone.": "سيتم حذف جميع هذه السجلات وأحداث الرصد المرتبطة بها نهائيًا. لا يمكن التراجع عن هذا الإجراء.",
  "from the active match?": "من المباراة النشطة؟",
  "All scouting events recorded for this goalkeeper in this match will also be permanently deleted.": "سيتم أيضًا حذف جميع أحداث الرصد المسجلة لحارس المرمى هذا في هذه المباراة نهائيًا.",

  // General
  "Download PDF": "تنزيل PDF",
  "Export Excel": "تصدير Excel",
  "Export CSV": "تصدير CSV",
  Date: "التاريخ",
  Teams: "الفرق",
  Information: "المعلومات",
  Generated: "تم الإنشاء",
  Details: "التفاصيل",
  Wing: "جناح",
  "Fastbreak Pass": "تمريرة هجمة سريعة",
  "Goalkeeper Shot": "تسديدة حارس المرمى",
  Save: "تصدي",
  Goal: "هدف",
  "Goalkeeper Scores": "سجل حارس المرمى",
  "Goalkeeper Misses": "أخفق حارس المرمى",
  "Generated by COURTSIDE Handball Scouting": "تم إنشاؤه بواسطة نظام رصد كرة اليد",
  "Match-A": "المباراة-أ",
  "Match-B": "المباراة-ب",
  vs: "ضد",
  "Switch language to Arabic": "التبديل إلى العربية",
  "Switch language to English": "التبديل إلى الإنجليزية",

  // Loading and Error Messages
  "Unable to load saved matches.": "تعذّر تحميل المباريات المحفوظة.",
  "Unable to load Match A goalkeepers.": "تعذّر تحميل حراس مرمى المباراة أ.",
  "Unable to load Match B goalkeepers.": "تعذّر تحميل حراس مرمى المباراة ب.",
  "Unable to load Match A events.": "تعذّر تحميل أحداث المباراة أ.",
  "Unable to load Match B events.": "تعذّر تحميل أحداث المباراة ب.",
  "Unable to load goalkeepers.": "تعذّر تحميل حراس المرمى.",
  "Unable to load scouting events.": "تعذّر تحميل أحداث الرصد.",
  "Could not load goalkeepers.": "تعذّر تحميل حراس المرمى.",
  "Could not load scouting events.": "تعذّر تحميل أحداث الرصد.",
  "Could not save the event.": "تعذّر حفظ الحدث.",
  "Remove goalkeeper": "إزالة حارس المرمى",
  "No active match": "لا توجد مباراة نشطة",
  "Handball Scouting ERP": "نظام رصد كرة اليد",
  Available: "المتاح",
  "Registered Goalkeepers in Active Match": "حراس المرمى المسجلون في المباراة النشطة",
  "Goalkeepers currently registered in": "حراس المرمى المسجلون حاليًا في",
  "registered events": "أحداث مسجلة",
  "recorded events": "أحداث مسجلة",

  // Scouting Event Labels
  "SAVE +3": "تصدي +٣",
  "GOAL -2": "هدف -٢",
  "SAVE +4": "تصدي +٤",
  "SAVE +2": "تصدي +٢",
  "GOAL -1": "هدف -١",
  "SCORES +5": "يسجل +٥",
  "NO SCORE 0": "لم يسجل ٠",
  "MISS PASS -2": "تمريرة ضائعة -٢",
  "SCORES +7": "يسجل +٧",
  "MISSES -2": "إخفاق -٢",
};



type LanguageContextValue = {
  language: Language;
  direction: "ltr" | "rtl";
  toggleLanguage: () => void;
  t: (text: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() =>
    window.localStorage.getItem("courtside-language") === "en" ? "en" : "ar",
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem("courtside-language", language);
  }, [language]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      direction: language === "ar" ? "rtl" : "ltr",
      toggleLanguage: () =>
        setLanguage((current) => (current === "en" ? "ar" : "en")),
      t: (text) =>
        language === "ar" ? arabicTranslations[text] ?? text : text,
    }),
    [language],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }

  return context;
}

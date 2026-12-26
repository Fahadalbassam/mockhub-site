import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/*
 * MockHub for universities: the data behind the hub page, the public calculator,
 * the full market value, the university dashboard additions, department need,
 * research detail, incubation frameworks and company types. One module, so every
 * screen shows the same figures.
 */

/* ---------- Impact path (university → … → sustainable impact) ---------- */

export const IMPACT_STAGES: Txt[] = [
  t("الجامعة", "University"),
  t("الحاضنة", "Incubator"),
  t("رائد الأعمال", "Entrepreneurs"),
  t("الشركة الناشئة", "Startup"),
  t("منتجات وخدمات", "Products and services"),
  t("وظائف", "Jobs"),
  t("أثر اقتصادي مستدام", "Sustainable economic impact"),
]

/** Counts for stages 2–6, from the university's incubator records. */
export const IMPACT_COUNTS: (Txt | null)[] = [
  null,
  t("دفعتان نشطتان", "2 active cohorts"),
  t("42 رائد أعمال", "42 entrepreneurs"),
  t("6 شركات", "6 companies"),
  t("11 منتجاً وخدمة", "11 products and services"),
  t("51 وظيفة", "51 jobs"),
  null,
]

export const IMPACT_OUTPUTS: { value: Txt; label: Txt }[] = [
  { value: t("42", "42"), label: t("رائد أعمال متخرج", "graduate entrepreneurs") },
  { value: t("6", "6"), label: t("شركات نشطة", "active companies") },
  { value: t("51", "51"), label: t("وظيفة مستحدثة", "jobs created") },
  { value: t("7.6 م ر.س", "SAR 7.6M"), label: t("تمويل مستقطب", "funding raised") },
  { value: t("96%", "96%"), label: t("مطابقة معايير الاعتماد", "fit with accreditation standards") },
]

export const ACCREDITATION_LINE = t(
  "مطابقة معايير الاعتماد المؤسسي 96% · المعيار 7.4: ربط الابتكار الريادي بالتنمية الإقليمية",
  "96% fit with institutional accreditation standards · standard 7.4: tying entrepreneurial innovation to regional development",
)

export const QS_LINE = t("التصنيف الدولي: QS العالمي، الفئة 801–850 (2026)", "International ranking: QS World, band 801–850 (2026)")

/* ---------- Six themes (hub /universities) ---------- */

export const THEMES: { id: string; title: Txt; line: Txt; why: Txt }[] = [
  { id: "need", title: t("الاحتياج الفعلي للسوق", "Actual market need"), line: t("مؤشرات توظيف الخريجين، وفرص عمل مستحدثة تُبنى عليها الخطط الدراسية.", "Graduate employment indicators, and new job openings that study plans are built on."), why: t("لأن الخطط الدراسية تُبنى غالباً على التقدير، والسوق يتغير أسرع منها.", "Because study plans are often built on estimates, and the market moves faster than they do.") },
  { id: "kpis", title: t("مؤشرات الأداء وتصنيف الجامعة", "Performance indicators and ranking"), line: t("أرقام موثقة تقارن المخرجات بمستهدفات رؤية 2030.", "Documented figures that compare outcomes with Vision 2030 targets."), why: t("لأن ما لا يُقاس لا يُحسَّن.", "Because what isn't measured can't be improved.") },
  { id: "value", title: t("القيمة السوقية", "Market value"), line: t("تربط الباحثين عن عمل بالجامعة، وتكشف قيمة الخريج في سوق الرواتب.", "Links job seekers to their university and shows a graduate's worth in the salary market."), why: t("لأن الباحث عن عمل يفاوض غالباً دون مرجع.", "Because job seekers usually negotiate without a reference.") },
  { id: "research", title: t("الأبحاث والدراسات العليا", "Research and postgraduate studies"), line: t("من رسالة علمية إلى منتج في السوق، بطلب شراكة رسمي.", "From a thesis to a product on the market, through a formal partnership request."), why: t("لأن كثيراً من الأبحاث تنتهي في الأرشيف.", "Because much research ends up in the archive.") },
  { id: "incubation", title: t("برامج الاحتضان", "Incubation programmes"), line: t("إطاران: التخطيط الاستراتيجي والتنفيذ الاستراتيجي.", "Two frameworks: strategic planning and strategic execution."), why: t("لأن الاحتضان يحتاج اتجاهاً وأثراً يُقاس.", "Because incubation needs a direction and an impact you can measure.") },
  { id: "companies", title: t("نوعية الشركات ومزايا المنصة", "Types of companies and the platform's benefits"), line: t("مخرجات المعرفة ومخرجات التطبيق، وثلاث بوابات للجامعة.", "Knowledge outputs and application outputs, and three portals for the university."), why: t("لأن الشركة الناشئة دليل عملي على أن المعرفة تحولت إلى أثر.", "Because a startup is practical proof that knowledge became impact.") },
]

/* ---------- Quick estimate (jobs /market-value) and salary bands ---------- */

export type QuickDegree = "diploma" | "bachelor" | "master" | "phd"
export type QuickCerts = 0 | 1 | 2 | 3
export type QuickRank = "high" | "medium" | "unranked"
export type QuickAnswers = { degree: QuickDegree; years: number; certs: QuickCerts; rank: QuickRank }

export const QUICK_DEFAULT: QuickAnswers = { degree: "bachelor", years: 5, certs: 1, rank: "medium" }

export const QUICK_DEGREES: { id: QuickDegree; label: Txt }[] = [
  { id: "diploma", label: t("دبلوم", "Diploma") },
  { id: "bachelor", label: t("بكالوريوس", "Bachelor's") },
  { id: "master", label: t("ماجستير", "Master's") },
  { id: "phd", label: t("دكتوراه", "PhD") },
]
export const QUICK_CERTS: { id: QuickCerts; label: Txt }[] = [
  { id: 0, label: t("بدون", "None") },
  { id: 1, label: t("شهادة", "One") },
  { id: 2, label: t("شهادتان", "Two") },
  { id: 3, label: t("ثلاث فأكثر", "Three or more") },
]
export const QUICK_RANKS: { id: QuickRank; label: Txt }[] = [
  { id: "high", label: t("مرتفع", "High") },
  { id: "medium", label: t("متوسط", "Medium") },
  { id: "unranked", label: t("غير مصنّف", "Unranked") },
]

/** The five tiers, with the top of each band in SAR a month. */
export const VALUE_TIERS: { id: string; label: Txt; max: number }[] = [
  { id: "beginner", label: t("مبتدئ", "Beginner"), max: 7500 },
  { id: "foundation", label: t("تأسيسي", "Foundation"), max: 10500 },
  { id: "average", label: t("متوسط السوق", "Market average"), max: 14500 },
  { id: "advanced", label: t("متقدم", "Advanced"), max: 19500 },
  { id: "elite", label: t("نخبة", "Elite"), max: 60000 },
]

export function tierIndexOf(value: number) {
  const i = VALUE_TIERS.findIndex((x) => value <= x.max)
  return i === -1 ? VALUE_TIERS.length - 1 : i
}

/**
 * Salary bands, the one table the admin edits in «بيانات السوق». The median is
 * for a bachelor's holder with no experience at a medium-ranked university;
 * degree, years and ranking move it by the factors below.
 */
export type SalaryBand = { major: string; label: Txt; p10: number; p25: number; p50: number; p75: number; p90: number }
export const SALARY_BANDS_TABLE: SalaryBand[] = [
  { major: "general", label: t("كل التخصصات", "All majors"), p10: 5600, p25: 6900, p50: 8200, p75: 10100, p90: 12600 },
  { major: "software", label: t("تطوير البرمجيات", "Software development"), p10: 7400, p25: 9100, p50: 11000, p75: 13600, p90: 16900 },
  { major: "data", label: t("تحليل البيانات", "Data analytics"), p10: 6900, p25: 8400, p50: 10100, p75: 12500, p90: 15400 },
  { major: "security", label: t("الأمن السيبراني", "Cyber security"), p10: 8300, p25: 10200, p50: 12600, p75: 15600, p90: 19300 },
  { major: "engineering", label: t("الهندسة", "Engineering"), p10: 7200, p25: 8700, p50: 10500, p75: 12900, p90: 15800 },
  { major: "finance", label: t("المالية والمحاسبة", "Finance and accounting"), p10: 6100, p25: 7500, p50: 9100, p75: 11200, p90: 13800 },
  { major: "hr", label: t("الموارد البشرية", "Human resources"), p10: 5400, p25: 6500, p50: 7800, p75: 9500, p90: 11600 },
  { major: "marketing", label: t("التسويق", "Marketing"), p10: 5200, p25: 6300, p50: 7600, p75: 9300, p90: 11400 },
  { major: "health", label: t("الصحة", "Healthcare"), p10: 6800, p25: 8200, p50: 9900, p75: 12100, p90: 14900 },
]

export const BAND_DEGREE: Record<QuickDegree, number> = { diploma: 0.8, bachelor: 1, master: 1.15, phd: 1.3 }
export const BAND_RANK: Record<QuickRank, number> = { high: 1.08, medium: 1, unranked: 0.94 }
export const BAND_YEAR = 0.04
export const BAND_CERT = 0.04

export function bandFor(major?: string, table: SalaryBand[] = SALARY_BANDS_TABLE) {
  return table.find((b) => b.major === major) ?? table[0]
}

const r100 = (n: number) => Math.round(n / 100) * 100

/** The quick estimate: four factors, a fair range and the tier. */
export function quickValue(a: QuickAnswers, table?: SalaryBand[]) {
  const b = bandFor("general", table)
  const years = Math.min(15, Math.max(0, a.years))
  const mid = b.p50 * 1.35 * BAND_DEGREE[a.degree] * BAND_RANK[a.rank] * (1 + years * BAND_YEAR) * (1 + a.certs * BAND_CERT)
  const value = r100(mid)
  return { value, min: r100(mid * 0.9), max: r100(mid * 1.1), tier: tierIndexOf(value) }
}

/* ---------- Full market value: the six factors (points out of 100) ---------- */

export const FULL_FACTORS: { id: string; label: Txt; max: number | null; line: Txt }[] = [
  { id: "degree", label: t("المؤهل والدرجة العلمية", "Qualification and degree"), max: 25, line: t("الدرجة الأعلى ومدى صلتها بالمجال.", "Your highest degree and how close it is to your field.") },
  { id: "years", label: t("سنوات الخبرة والمسار المهني", "Years of experience and career path"), max: 25, line: t("سنوات العمل في المجال نفسه تُحسب كاملة.", "Years in the same field count in full.") },
  { id: "rank", label: t("مكافأة تصنيف الجامعة", "University ranking bonus"), max: 20, line: t("تصنيف جامعتك محلياً ودولياً.", "Your university's local and international ranking.") },
  { id: "certs", label: t("الشهادات المهنية", "Professional certificates"), max: 15, line: t("الشهادات المعتمدة المطلوبة في مجالك.", "Accredited certificates employers in your field ask for.") },
  { id: "gpa", label: t("المعدل التراكمي", "GPA"), max: 10, line: t("يؤثر أكثر في أول ثلاث سنوات بعد التخرج.", "Counts most in the first three years after graduating.") },
  { id: "vision", label: t("مهارات مطبقة في مشاريع رؤية 2030", "Skills applied on Vision 2030 projects"), max: null, line: t("نسبة مطابقة مهاراتك لاحتياج مشاريع الرؤية.", "How well your skills match what Vision 2030 projects need.") },
]

export const VISION_SKILLS: { id: string; label: Txt }[] = [
  { id: "cloud", label: t("الحوسبة السحابية", "Cloud computing") },
  { id: "ai", label: t("الذكاء الاصطناعي التطبيقي", "Applied AI") },
  { id: "smartcity", label: t("المدن الذكية", "Smart cities") },
  { id: "renewables", label: t("الطاقة المتجددة", "Renewable energy") },
  { id: "tourism", label: t("تقنيات السياحة", "Tourism technology") },
  { id: "logistics", label: t("سلاسل الإمداد", "Supply chains") },
  { id: "cyber", label: t("الأمن السيبراني", "Cyber security") },
  { id: "data", label: t("هندسة البيانات", "Data engineering") },
]

export const WHAT_IF_CERTS: { id: string; label: string; effect: number }[] = [
  { id: "aws-sa", label: "AWS Solutions Architect", effect: 0.09 },
  { id: "cka", label: "CKA (Kubernetes)", effect: 0.07 },
  { id: "pmp", label: "PMP", effect: 0.08 },
  { id: "cissp", label: "CISSP", effect: 0.11 },
  { id: "cfa", label: "CFA Level I", effect: 0.06 },
  { id: "socpa", label: "SOCPA", effect: 0.07 },
]

/* ---------- The university's graduates' value (linked graduates only) ---------- */

export const GRADUATE_VALUE = {
  linked: 412,
  average: 12900,
  market: 12100,
  /** Share of linked graduates in each of the five tiers. */
  tiers: [8, 25, 47, 15, 5],
  roles: [
    { role: t("مهندس برمجيات", "Software engineer"), salary: 14500, hiring: 92 },
    { role: t("محلل أمن سيبراني", "Cyber security analyst"), salary: 16000, hiring: 95 },
    { role: t("محلل بيانات", "Data analyst"), salary: 15200, hiring: 88 },
    { role: t("مهندس كهربائي", "Electrical engineer"), salary: 13100, hiring: 81 },
  ],
}

/** The extra indicators tabs: graduates still looking, incubated companies. */
export const JOB_SEEKERS = { looking: 1591, of: 6120, pct: 26, months6: 9 }

/* ---------- Department need (from monitored adverts) ---------- */

export type TaughtState = "yes" | "partly" | "no"
export const TAUGHT: Record<TaughtState, Txt> = { yes: t("في الخطة", "In the plan"), partly: t("جزئياً", "Partly"), no: t("غير مدرّس", "Not taught") }

export type DepartmentNeed = {
  adverts: number
  roles: { role: Txt; n: number }[]
  cities: { city: Txt; pct: number }[]
  skills: { skill: string | Txt; taught: TaughtState; share: number }[]
  opportunities: { id: string; kind: "coop" | "partner" | "job"; title: Txt; with: Txt; seats?: number }[]
  notes: Txt[]
}

export const ADVERT_SOURCES: { id: string; name: Txt; scope: "national" | "international"; synced: Txt; adverts: number }[] = [
  { id: "gastat", name: t("الهيئة العامة للإحصاء", "GASTAT"), scope: "national", synced: t("1 ديسمبر 2026", "1 Dec 2026"), adverts: 0 },
  { id: "opendata", name: t("المنصة الوطنية للبيانات المفتوحة", "National Open Data Portal"), scope: "national", synced: t("1 ديسمبر 2026", "1 Dec 2026"), adverts: 0 },
  { id: "taqat", name: t("بوابة العمل الوطنية (طاقات)", "National Labour Gateway (Taqat)"), scope: "national", synced: t("7 ديسمبر 2026", "7 Dec 2026"), adverts: 18420 },
  { id: "mockhub", name: t("إعلانات وظائف موك هب", "MockHub Jobs adverts"), scope: "national", synced: t("مباشر", "Live"), adverts: 3260 },
  { id: "gulftalent", name: t("GulfTalent", "GulfTalent"), scope: "international", synced: t("6 ديسمبر 2026", "6 Dec 2026"), adverts: 5140 },
  { id: "bayt", name: t("Bayt", "Bayt"), scope: "international", synced: t("6 ديسمبر 2026", "6 Dec 2026"), adverts: 7380 },
]

export const NEED_SOURCE = t(
  "المصدر: الهيئة العامة للإحصاء، والمنصة الوطنية للبيانات المفتوحة، وبوابة العمل الوطنية، وإعلانات وظائف موك هب · آخر تحديث 7 ديسمبر 2026",
  "Source: GASTAT, the National Open Data Portal, the National Labour Gateway and MockHub Jobs adverts · last updated 7 Dec 2026",
)

const CITY4 = (r: number, e: number, j: number, rem: number) => [
  { city: t("الرياض", "Riyadh"), pct: r },
  { city: t("الشرقية", "Eastern Province"), pct: e },
  { city: t("جدة", "Jeddah"), pct: j },
  { city: t("عن بُعد", "Remote"), pct: rem },
]

export const DEPARTMENT_NEED: Record<string, DepartmentNeed> = {
  d1: {
    adverts: 612,
    roles: [{ role: t("مهندس برمجيات", "Software engineer"), n: 241 }, { role: t("مطور واجهات", "Front-end developer"), n: 132 }, { role: t("مهندس سحابة", "Cloud engineer"), n: 96 }, { role: t("مهندس تعلم آلي", "Machine learning engineer"), n: 71 }],
    cities: CITY4(46, 29, 15, 10),
    skills: [{ skill: "Python", taught: "yes", share: 44 }, { skill: "Java", taught: "yes", share: 31 }, { skill: "React", taught: "partly", share: 28 }, { skill: "Cloud (AWS / Azure)", taught: "no", share: 38 }, { skill: "DevOps", taught: "no", share: 22 }],
    opportunities: [
      { id: "o-d1-1", kind: "coop", title: t("تدريب تعاوني: هندسة سحابية", "Co-op: cloud engineering"), with: t("أفق للحلول", "Ofoq Solutions"), seats: 4 },
      { id: "o-d1-2", kind: "partner", title: t("شراكة: مختبر DevOps للطلاب", "Partnership: a DevOps lab for students"), with: t("نماء الرقمية", "Namaa Digital") },
    ],
    notes: [t("الحوسبة السحابية مطلوبة في 38% من الإعلانات ولا تُدرّس.", "Cloud computing appears in 38% of adverts and isn't taught."), t("DevOps غائبة عن الخطة، والطلب عليها يرتفع.", "DevOps is missing from the plan, and demand is rising."), t("React تُدرّس جزئياً في مقرر تطوير الويب.", "React is partly taught in the web development course.")],
  },
  d2: {
    adverts: 465,
    roles: [{ role: t("محلل بيانات", "Data analyst"), n: 184 }, { role: t("مهندس بيانات", "Data engineer"), n: 121 }, { role: t("محلل ذكاء أعمال", "BI analyst"), n: 96 }, { role: t("عالم بيانات مبتدئ", "Junior data scientist"), n: 64 }],
    cities: CITY4(41, 33, 18, 8),
    skills: [{ skill: "Python", taught: "yes", share: 41 }, { skill: "SQL", taught: "yes", share: 52 }, { skill: "Power BI", taught: "partly", share: 34 }, { skill: "Cloud (AWS / Azure)", taught: "no", share: 38 }, { skill: t("هندسة البيانات", "Data engineering"), taught: "no", share: 29 }],
    opportunities: [
      { id: "o-d2-1", kind: "coop", title: t("تدريب تعاوني: هندسة بيانات", "Co-op: data engineering"), with: t("نماء الرقمية", "Namaa Digital"), seats: 3 },
      { id: "o-d2-2", kind: "partner", title: t("شراكة: معسكر Power BI", "Partnership: a Power BI bootcamp"), with: t("بيت الخبرة المالية", "Financial Expertise House") },
    ],
    notes: [t("الحوسبة السحابية مطلوبة في 38% من الإعلانات وغير مدرّسة.", "Cloud computing is asked for in 38% of adverts and isn't taught."), t("هندسة البيانات: مقرر اختياري واحد، والطلب في ازدياد.", "Data engineering: one elective course, and demand is growing."), t("Power BI يُدرّس جزئياً ضمن مقرر الإحصاء.", "Power BI is partly taught within the statistics course.")],
  },
  d3: {
    adverts: 538,
    roles: [{ role: t("مهندس كهربائي", "Electrical engineer"), n: 212 }, { role: t("مهندس طاقة متجددة", "Renewable energy engineer"), n: 138 }, { role: t("مهندس أنظمة تحكم", "Control systems engineer"), n: 104 }, { role: t("مهندس صيانة", "Maintenance engineer"), n: 84 }],
    cities: CITY4(28, 51, 14, 7),
    skills: [{ skill: "AutoCAD", taught: "yes", share: 36 }, { skill: "PLC / SCADA", taught: "partly", share: 33 }, { skill: t("أنظمة الطاقة الشمسية", "Solar power systems"), taught: "partly", share: 31 }, { skill: "ETAP", taught: "no", share: 19 }, { skill: t("الأمن السيبراني الصناعي", "Industrial cyber security"), taught: "no", share: 17 }],
    opportunities: [{ id: "o-d3-1", kind: "coop", title: t("تدريب تعاوني: محطات شمسية", "Co-op: solar plants"), with: t("مجموعة الواحة للتقنية", "Al Waha Technology Group"), seats: 5 }],
    notes: [t("ETAP مطلوب في 19% من الإعلانات وغير مدرّس.", "ETAP is asked for in 19% of adverts and isn't taught."), t("الأمن السيبراني الصناعي غائب عن الخطة.", "Industrial cyber security is missing from the plan.")],
  },
  d4: {
    adverts: 301,
    roles: [{ role: t("مهندس مدني", "Civil engineer"), n: 131 }, { role: t("مهندس موقع", "Site engineer"), n: 88 }, { role: t("مهندس تخطيط مشاريع", "Project planning engineer"), n: 52 }, { role: t("مهندس BIM", "BIM engineer"), n: 30 }],
    cities: CITY4(44, 30, 22, 4),
    skills: [{ skill: "AutoCAD", taught: "yes", share: 48 }, { skill: "Primavera P6", taught: "partly", share: 29 }, { skill: "BIM / Revit", taught: "no", share: 27 }, { skill: t("إدارة المشاريع", "Project management"), taught: "partly", share: 25 }],
    opportunities: [{ id: "o-d4-1", kind: "partner", title: t("شراكة: ورشة BIM للطلاب", "Partnership: a BIM workshop for students"), with: t("رواسي للاستشارات", "Rawasi Consultants") }],
    notes: [t("BIM مطلوب في 27% من الإعلانات ولا يُدرّس.", "BIM appears in 27% of adverts and isn't taught.")],
  },
  d5: {
    adverts: 284,
    roles: [{ role: t("محاسب", "Accountant"), n: 126 }, { role: t("مدقق داخلي", "Internal auditor"), n: 71 }, { role: t("محلل مالي", "Financial analyst"), n: 58 }, { role: t("أخصائي زكاة وضريبة", "Zakat and tax specialist"), n: 29 }],
    cities: CITY4(47, 27, 21, 5),
    skills: [{ skill: "IFRS", taught: "yes", share: 39 }, { skill: "SAP", taught: "no", share: 28 }, { skill: t("الفوترة الإلكترونية", "E-invoicing"), taught: "partly", share: 24 }, { skill: "Excel", taught: "yes", share: 46 }],
    opportunities: [{ id: "o-d5-1", kind: "coop", title: t("تدريب تعاوني: الإقفال الشهري", "Co-op: month-end close"), with: t("مسار المالية", "Masar Finance"), seats: 2 }],
    notes: [t("SAP مطلوب في 28% من الإعلانات وغير مدرّس.", "SAP is asked for in 28% of adverts and isn't taught.")],
  },
  d6: {
    adverts: 196,
    roles: [{ role: t("أخصائي موارد بشرية", "HR specialist"), n: 82 }, { role: t("أخصائي استقطاب", "Talent acquisition specialist"), n: 54 }, { role: t("أخصائي رواتب", "Payroll specialist"), n: 36 }, { role: t("شريك أعمال موارد بشرية", "HR business partner"), n: 24 }],
    cities: CITY4(51, 24, 19, 6),
    skills: [{ skill: t("أنظمة الموارد البشرية (HRIS)", "HR systems (HRIS)"), taught: "partly", share: 37 }, { skill: t("نظام العمل السعودي", "Saudi Labour Law"), taught: "yes", share: 41 }, { skill: t("تحليلات الموارد البشرية", "People analytics"), taught: "no", share: 23 }],
    opportunities: [{ id: "o-d6-1", kind: "coop", title: t("تدريب تعاوني: الاستقطاب", "Co-op: talent acquisition"), with: t("تمكين للموارد البشرية", "Tamkeen HR"), seats: 3 }],
    notes: [t("تحليلات الموارد البشرية مطلوبة في 23% من الإعلانات ولا تُدرّس.", "People analytics appears in 23% of adverts and isn't taught.")],
  },
  d7: {
    adverts: 173,
    roles: [{ role: t("محلل معلوماتية صحية", "Health informatics analyst"), n: 69 }, { role: t("أخصائي سجلات طبية", "Medical records specialist"), n: 48 }, { role: t("محلل بيانات صحية", "Health data analyst"), n: 36 }, { role: t("مدير أنظمة صحية", "Health systems administrator"), n: 20 }],
    cities: CITY4(43, 31, 20, 6),
    skills: [{ skill: "HL7 / FHIR", taught: "partly", share: 31 }, { skill: "SQL", taught: "yes", share: 35 }, { skill: t("ترميز ICD-10", "ICD-10 coding"), taught: "yes", share: 29 }, { skill: "Power BI", taught: "no", share: 18 }],
    opportunities: [{ id: "o-d7-1", kind: "partner", title: t("شراكة: ربط الوصفات بالصيدليات", "Partnership: linking prescriptions to pharmacies"), with: t("وصفة", "Wasfa") }],
    notes: [t("Power BI مطلوب في 18% من الإعلانات ولا يُدرّس.", "Power BI appears in 18% of adverts and isn't taught.")],
  },
}

/* ---------- Research detail (thesis and innovation campaigns) ---------- */

export type ResearchType = "masters" | "phd" | "patent" | "project"
export const RESEARCH_TYPES: Record<ResearchType, Txt> = {
  masters: t("رسالة ماجستير", "Master's thesis"),
  phd: t("رسالة دكتوراه", "PhD thesis"),
  patent: t("براءة اختراع", "Patent"),
  project: t("مشروع بحثي", "Research project"),
}

export const RESEARCH_SECTIONS: { id: string; label: Txt }[] = [
  { id: "overview", label: t("نظرة عامة", "Overview") },
  { id: "problem", label: t("المشكلة", "The problem") },
  { id: "solution", label: t("الحل الابتكاري", "The innovative solution") },
  { id: "method", label: t("التقنيات والمنهجية", "Technologies and method") },
  { id: "uses", label: t("التطبيقات التجارية", "Commercial uses") },
  { id: "impact", label: t("الأثر الاقتصادي", "Economic impact") },
]

export const REQUEST_KINDS: { id: "partnership" | "sponsor" | "licence" | "trial"; label: Txt; button: Txt }[] = [
  { id: "partnership", label: t("شراكة", "Partnership"), button: t("طلب شراكة", "Request a partnership") },
  { id: "sponsor", label: t("رعاية", "Sponsorship"), button: t("طلب رعاية", "Request sponsorship") },
  { id: "licence", label: t("ترخيص", "Licensing"), button: t("طلب ترخيص", "Request a licence") },
  { id: "trial", label: t("تجربة", "Field trial"), button: t("طلب تجربة", "Request a field trial") },
]

export const APPROVAL_LINE = t("معتمد رسمياً من وكالة الجامعة للدراسات العليا والبحث العلمي", "Officially approved by the university's Vice Rectorate for Graduate Studies and Research")

export type ResearchDetail = {
  id: string
  type: ResearchType
  title: Txt
  university: string
  researcher: Txt
  researcherUnit: Txt
  supervisor: Txt
  supervisorUnit: Txt
  dept: string
  trl: number
  trlLine: Txt
  patent?: string
  approved: boolean
  summary: Txt
  tags: string[]
  views: number
  enquiries: number
  offers: number
  publishedDays: number
  fitsNeed: boolean
  sections: Record<string, Txt>
}

export const TRL_LINES: Txt[] = [
  t("مبدأ أساسي", "Basic principle"), t("مفهوم تقني", "Technology concept"), t("إثبات المفهوم", "Proof of concept"),
  t("تحقق مخبري", "Lab validation"), t("تحقق في بيئة مماثلة", "Validated in a relevant setting"), t("نموذج في بيئة مماثلة", "Prototype in a relevant setting"),
  t("نموذج صناعي مجرّب ميدانياً", "Industrial prototype proven in the field"), t("نظام مكتمل ومؤهل", "Complete, qualified system"), t("نظام مثبت تشغيلياً", "System proven in operation"),
]

export const RESEARCH: ResearchDetail[] = [
  {
    id: "cp9", type: "patent", title: t("طلاء نانوي يقلل حرارة الألواح الشمسية", "Nano-coating that cools solar panels"), university: "iau",
    researcher: t("د. سلمان الغامدي", "Dr. Salman Alghamdi"), researcherUnit: t("كلية الهندسة · قسم الهندسة الكهربائية", "College of Engineering · Electrical Engineering"),
    supervisor: t("أ.د. فهد الشمري", "Prof. Fahad Alshammari"), supervisorUnit: t("مركز أبحاث الطاقة المتجددة", "Renewable Energy Research Centre"),
    dept: "d3", trl: 6, trlLine: TRL_LINES[5], patent: "SA 2025/1187", approved: true,
    summary: t("طلاء نانوي شفاف يخفض حرارة سطح الألواح الشمسية 8 درجات في صيف المنطقة الشرقية، فيرفع كفاءة التحويل 4% ويطيل عمر اللوح. جُرّب على محطة في الظهران لمدة 14 شهراً.", "A clear nano-coating that lowers panel surface temperature by 8°C in the Eastern Province summer, raising conversion efficiency by 4% and extending panel life. Trialled on a plant in Dhahran for 14 months."),
    tags: ["#CleanTech", "#Solar", "#Nanomaterials", "#Vision 2030"], views: 3300, enquiries: 9, offers: 3, publishedDays: 15, fitsNeed: true,
    sections: {
      overview: t("يقدّم البحث طلاءً نانوياً قائماً على السيليكا يعكس الأشعة تحت الحمراء ويسمح بمرور الضوء المرئي، ويعرض كل قسم جانباً منه: من المشكلة إلى الأثر الاقتصادي المتوقع.", "The research presents a silica-based nano-coating that reflects infrared and lets visible light through. Each section covers one side of it, from the problem to the expected economic impact."),
      problem: t("تفقد الألواح الشمسية نحو 0.45% من كفاءتها مع كل درجة حرارة فوق 25، وتتجاوز حرارة سطحها 70 درجة صيفاً في المنطقة الشرقية.", "Solar panels lose about 0.45% of their efficiency for every degree above 25°C, and their surfaces pass 70°C in the Eastern Province summer."),
      solution: t("طلاء يُرش في المصنع أو في الموقع، يخفض الحرارة دون تبريد بالماء، ويقاوم الغبار بخاصية طاردة له.", "A coating sprayed at the factory or on site that cools panels without water cooling and repels dust."),
      method: t("تصنيع بطريقة سول-جل، واختبارات تسارع للعوامل الجوية، ومقارنة 120 لوحاً مطلياً بـ 120 لوحاً غير مطلي لمدة 14 شهراً.", "Sol-gel synthesis, accelerated weathering tests, and a 14-month comparison of 120 coated panels with 120 uncoated ones."),
      uses: t("محطات الطاقة الشمسية الكبرى، وأسطح المباني التجارية، ومزارع الطاقة في نيوم والمنطقة الشرقية.", "Utility-scale solar plants, commercial rooftops, and solar farms in NEOM and the Eastern Province."),
      impact: t("وفر متوقع 3.1 مليون ريال سنوياً لكل محطة بقدرة 100 ميغاواط، و1,200 طن أقل من الانبعاثات.", "Expected savings of SAR 3.1M a year per 100 MW plant, and 1,200 fewer tonnes of emissions."),
    },
  },
  {
    id: "cp12", type: "patent", title: t("مستشعر رطوبة منخفض التكلفة للنخيل", "Low-cost moisture sensor for palms"), university: "iau",
    researcher: t("د. منيرة العمير", "Dr. Muneera Alomair"), researcherUnit: t("كلية الهندسة · قسم الهندسة الكهربائية", "College of Engineering · Electrical Engineering"),
    supervisor: t("أ.د. عبدالله الدوسري", "Prof. Abdullah Aldossari"), supervisorUnit: t("كلية علوم الحاسب · قسم الذكاء الاصطناعي", "College of Computer Science · Artificial Intelligence"),
    dept: "d3", trl: 7, trlLine: TRL_LINES[6], patent: "SA 2024/0932", approved: true,
    summary: t("مستشعر رطوبة تربة بتكلفة 40 ريالاً يرسل قراءاته لاسلكياً إلى لوحة ري، فرشّد استهلاك مياه النخيل 30% في تجارب ثلاث مزارع بالأحساء.", "A SAR 40 soil-moisture sensor that sends readings wirelessly to an irrigation dashboard, cutting palm water use by 30% in trials on three Al-Ahsa farms."),
    tags: ["#AgTech", "#IoT", "#Water", "#Al-Ahsa Oasis", "#Vision 2030"], views: 2800, enquiries: 14, offers: 4, publishedDays: 120, fitsNeed: true,
    sections: {
      overview: t("يعرض البحث مستشعراً بسيطاً يمكن تصنيعه محلياً، وكيف يقود قرار الري في مزارع النخيل.", "The research presents a simple sensor that can be made locally, and how it drives irrigation decisions on palm farms."),
      problem: t("يُروى النخيل في الأحساء غالباً بجداول ثابتة، فيُهدر جزء كبير من المياه الجوفية.", "Palms in Al-Ahsa are usually watered on fixed schedules, wasting much of the groundwater."),
      solution: t("مستشعر سعوي مغلف يقيس الرطوبة على عمقين ويرسل القراءة كل ساعة.", "A sealed capacitive sensor that measures moisture at two depths and reports every hour."),
      method: t("تصميم دوائر منخفضة الطاقة، ومعايرة على ثلاثة أنواع تربة، وتجربة 18 شهراً.", "Low-power circuit design, calibration on three soil types, and an 18-month trial."),
      uses: t("مزارع النخيل، والحدائق العامة، وشبكات الري البلدية.", "Palm farms, public parks and municipal irrigation networks."),
      impact: t("خفض 30% من مياه الري يعادل 9 ملايين متر مكعب سنوياً لو طُبّق على 10% من نخيل الأحساء.", "A 30% cut in irrigation water equals 9 million cubic metres a year if applied to 10% of Al-Ahsa's palms."),
    },
  },
  {
    id: "cp13", type: "masters", title: t("خوارزمية هجينة لترشيد الري الذكي في واحات الأحساء", "A hybrid algorithm for smart irrigation in the Al-Ahsa oases"), university: "iau",
    researcher: t("م. سارة العتيبي", "Eng. Sara Alotaibi"), researcherUnit: t("كلية علوم الحاسب · قسم الذكاء الاصطناعي", "College of Computer Science · Artificial Intelligence"),
    supervisor: t("أ.د. عبدالله الدوسري", "Prof. Abdullah Aldossari"), supervisorUnit: t("كلية علوم الحاسب · قسم الذكاء الاصطناعي", "College of Computer Science · Artificial Intelligence"),
    dept: "d1", trl: 7, trlLine: TRL_LINES[6], patent: "SA-2024-9182", approved: true,
    summary: t("نموذج حوسبي يدمج بيانات استشعار رطوبة التربة مع صور الأقمار الصناعية لتوجيه الري الدقيق لنخيل التمر. خفّضت التجارب الميدانية استهلاك المياه الجوفية 38.4% ورفعت الإنتاجية 14.2%.", "A model that combines soil-moisture sensing with satellite imagery to direct precise irrigation of date palms. Field trials cut groundwater use by 38.4% and raised yield by 14.2%."),
    tags: ["#IoT", "#Deep Learning", "#AgTech", "#Al-Ahsa Oasis", "#Vision 2030"], views: 1840, enquiries: 46, offers: 9, publishedDays: 12, fitsNeed: true,
    sections: {
      overview: t("قدّمت الرسالة نموذجاً حوسبياً مبتكراً لإدارة الري في واحة الأحساء، ويعرض كل قسم من الأقسام الستة جانباً من البحث: من المشكلة إلى الأثر الاقتصادي المتوقع.", "The thesis presents a new model for managing irrigation in the Al-Ahsa oasis. Each of the six sections covers one side of the research, from the problem to the expected economic impact."),
      problem: t("تستنزف الزراعة أكثر من 80% من المياه الجوفية في الأحساء، وأغلب الري يتم بالغمر دون قياس.", "Farming uses more than 80% of Al-Ahsa's groundwater, and most irrigation is flood irrigation without measurement."),
      solution: t("خوارزمية هجينة تجمع شبكة عصبية للتنبؤ بحاجة النخلة مع قواعد خبراء محلية، وتصدر جدول ري يومياً لكل قطعة.", "A hybrid algorithm that pairs a neural network predicting each palm's need with local expert rules, producing a daily irrigation plan per plot."),
      method: t("شبكة مستشعرات LoRaWAN، وصور Sentinel-2، ونموذج LSTM مدرّب على بيانات ثلاث سنوات من 42 مزرعة.", "A LoRaWAN sensor network, Sentinel-2 imagery, and an LSTM model trained on three years of data from 42 farms."),
      uses: t("مزارع النخيل التجارية، ووزارة البيئة والمياه والزراعة، وشركات الري الذكي.", "Commercial palm farms, the Ministry of Environment, Water and Agriculture, and smart irrigation companies."),
      impact: t("وفر متوقع 46 مليون متر مكعب من المياه سنوياً وزيادة دخل المزارع 14% عند التطبيق على مستوى الواحة.", "Expected savings of 46 million cubic metres of water a year and 14% more farm income if applied across the oasis."),
    },
  },
  {
    id: "cp10", type: "phd", title: t("التنبؤ بالطلب على المياه في الأحساء", "Forecasting water demand in Al-Ahsa"), university: "iau",
    researcher: t("م. ريم الحسن", "Eng. Reem Alhassan"), researcherUnit: t("كلية الهندسة · قسم الهندسة المدنية", "College of Engineering · Civil Engineering"),
    supervisor: t("د. ماجد القحطاني", "Dr. Majed Alqahtani"), supervisorUnit: t("كلية الهندسة · قسم الهندسة المدنية", "College of Engineering · Civil Engineering"),
    dept: "d4", trl: 3, trlLine: TRL_LINES[2], approved: false,
    summary: t("نموذج تنبؤي للطلب على المياه في واحة الأحساء يربط الاستهلاك بالطقس والنمو السكاني.", "A forecasting model for water demand in the Al-Ahsa oasis that ties use to weather and population growth."),
    tags: ["#Water", "#Forecasting", "#Vision 2030"], views: 0, enquiries: 0, offers: 0, publishedDays: 0, fitsNeed: true,
    sections: {
      overview: t("بحث دكتوراه في مراحله الأولى.", "A doctoral study in its early stages."),
      problem: t("تخطيط شبكات المياه يعتمد على متوسطات سنوية لا تعكس الذروة.", "Water network planning relies on yearly averages that miss the peaks."),
      solution: t("نموذج يتنبأ بالطلب أسبوعياً لكل حي.", "A model that forecasts weekly demand for each neighbourhood."),
      method: t("بيانات عدادات ذكية لثلاث سنوات، ونماذج سلاسل زمنية.", "Three years of smart-meter data and time-series models."),
      uses: t("شركة المياه الوطنية والبلديات.", "The National Water Company and municipalities."),
      impact: t("خفض الفاقد في الشبكة بنسبة تقديرية 6%.", "An estimated 6% cut in network losses."),
    },
  },
  {
    id: "cp11", type: "masters", title: t("نموذج عربي لفرز السير الذاتية", "An Arabic model for CV screening"), university: "iau",
    researcher: t("أ. عبدالعزيز البقمي", "Abdulaziz Albuqami"), researcherUnit: t("كلية علوم الحاسب · قسم علوم الحاسب", "College of Computer Science · Computer Science"),
    supervisor: t("د. هيفاء الزهراني", "Dr. Haifa Alzahrani"), supervisorUnit: t("كلية علوم الحاسب · قسم علوم الحاسب", "College of Computer Science · Computer Science"),
    dept: "d1", trl: 2, trlLine: TRL_LINES[1], approved: false,
    summary: t("نموذج لغوي عربي لفرز السير الذاتية بعدل، دون تحيز للاسم أو المدينة.", "An Arabic language model that screens CVs fairly, without bias on name or city."),
    tags: ["#NLP", "#HRTech"], views: 0, enquiries: 0, offers: 0, publishedDays: 0, fitsNeed: false,
    sections: {
      overview: t("مسودة رسالة ماجستير.", "A master's thesis in draft."),
      problem: t("أدوات الفرز الحالية مدرّبة على الإنجليزية وتتحيز ضد السير العربية.", "Current screening tools are trained on English and are biased against Arabic CVs."),
      solution: t("نموذج مدرّب على سير عربية مع اختبارات عدالة.", "A model trained on Arabic CVs with fairness tests."),
      method: t("ضبط نموذج لغوي مفتوح على 40 ألف سيرة مجهولة الهوية.", "Fine-tuning an open language model on 40,000 anonymised CVs."),
      uses: t("منصات التوظيف وإدارات الموارد البشرية.", "Hiring platforms and HR departments."),
      impact: t("تقليل وقت الفرز 60% مع عدالة أعلى.", "60% less screening time with fairer outcomes."),
    },
  },
]

export function researchById(id: string) {
  return RESEARCH.find((r) => r.id === id)
}

/** Research the incubator site shows: approved and published. */
export const PUBLISHED_RESEARCH = RESEARCH.filter((r) => r.approved)

/* ---------- Incubation frameworks («خطة الاحتضان») ---------- */

export type StepState = "done" | "doing" | "next"
export const STEP_STATES: Record<StepState, Txt> = { done: t("منجز", "Done"), doing: t("جارٍ", "In progress"), next: t("التالي", "Next") }

export type FrameworkStep = { id: string; title: Txt; owner: Txt; indicator: Txt; value: string; state: StepState }

export const FRAMEWORKS: { id: "planning" | "execution"; title: Txt; steps: FrameworkStep[] }[] = [
  {
    id: "planning", title: t("الإطار الأول: التخطيط الاستراتيجي", "Framework one: strategic planning"),
    steps: [
      { id: "p1", title: t("قراءة الاحتياج الفعلي ومؤشرات الأداء", "Read actual need and the indicators"), owner: t("مكتب الخريجين والتوظيف", "Career and alumni office"), indicator: t("أقسام لها مؤشرات", "Departments with indicators"), value: "12", state: "done" },
      { id: "p2", title: t("تحديد التخصصات والقطاعات ذات الأولوية", "Set priority majors and sectors"), owner: t("وكالة الجامعة للتطوير", "Vice Rectorate for Development"), indicator: t("تخصصات ذات أولوية", "Priority majors"), value: "3", state: "done" },
      { id: "p3", title: t("ربط الأبحاث بخطة الجامعة والمستهدفات الوطنية", "Tie research to the university plan and national targets"), owner: t("عمادة البحث العلمي", "Deanship of Scientific Research"), indicator: t("أبحاث مرتبطة من 21", "Linked research, of 21"), value: "14", state: "doing" },
      { id: "p4", title: t("وضع مؤشرات نجاح قابلة للقياس", "Set measurable success indicators"), owner: t("وحدة الجودة", "Quality unit"), indicator: t("مؤشرات معتمدة", "Approved indicators"), value: "0", state: "next" },
    ],
  },
  {
    id: "execution", title: t("الإطار الثاني: التنفيذ الاستراتيجي", "Framework two: strategic execution"),
    steps: [
      { id: "e1", title: t("احتضان الأبحاث الجاهزة والفرق الرائدة", "Incubate ready research and leading teams"), owner: t("حاضنة الجامعة", "University incubator"), indicator: t("فرق وأبحاث محتضنة", "Teams and research incubated"), value: "8", state: "done" },
      { id: "e2", title: t("تمويل وشراكات مع جهات السوق", "Funding and market partnerships"), owner: t("مكتب الشراكات", "Partnerships office"), indicator: t("تمويل مستقطب (م ر.س)", "Funding raised (SAR M)"), value: "7.6", state: "doing" },
      { id: "e3", title: t("استحداث شركات ذات علامات تجارية", "Create branded companies"), owner: t("حاضنة الجامعة", "University incubator"), indicator: t("شركات بعلامة تجارية", "Branded companies"), value: "6", state: "doing" },
      { id: "e4", title: t("قياس الأثر وتغذية التخطيط من جديد", "Measure impact and feed it back into planning"), owner: t("وحدة الجودة", "Quality unit"), indicator: t("تقارير أثر منشورة", "Impact reports published"), value: "0", state: "next" },
    ],
  },
]

export const INCUBATION_VISION = t(
  "رؤيتنا الاستراتيجية: أن تخرج من كل جامعة شركات بعلامات تجارية خاصة بها، تعود إليها بالمعرفة والوظائف والتدريب.",
  "Our strategic vision: every university graduates branded companies of its own that give back through knowledge, jobs and training.",
)

/* ---------- Company types ---------- */

export type CompanyType = "knowledge" | "application"
export const COMPANY_TYPES: Record<CompanyType, Txt> = { knowledge: t("مخرجات معرفية", "Knowledge outputs"), application: t("مخرجات تطبيقية", "Application outputs") }

export const COMPANY_SUBTYPES: { id: string; type: CompanyType; label: Txt }[] = [
  { id: "training", type: "knowledge", label: t("التدريب والتطوير المهني", "Training and professional development") },
  { id: "curricula", type: "knowledge", label: t("المناهج والمحتوى التعليمي", "Curricula and learning content") },
  { id: "consulting", type: "knowledge", label: t("الاستشارات البحثية وتحليل البيانات", "Research consulting and data analysis") },
  { id: "elearning", type: "knowledge", label: t("منصات التعلم الرقمي", "Digital learning platforms") },
  { id: "digital", type: "application", label: t("منتجات رقمية وتقنية", "Digital and technical products") },
  { id: "industrial", type: "application", label: t("خدمات صناعية وهندسية", "Industrial and engineering services") },
  { id: "spinoff", type: "application", label: t("شركة منبثقة من بحث جامعي", "Spin-off from university research") },
  { id: "vision", type: "application", label: t("حلول لقطاعات رؤية 2030", "Solutions for Vision 2030 sectors") },
]

export function subtypeLabel(id?: string) {
  return COMPANY_SUBTYPES.find((s) => s.id === id)?.label
}

export const INCUBATOR_SECTORS: { id: string; label: Txt }[] = [
  { id: "agtech", label: t("التقنية الزراعية وسلاسل الإمداد", "AgTech and supply chains") },
  { id: "ai", label: t("الذكاء الاصطناعي وإنترنت الأشياء", "AI and IoT") },
  { id: "logistics", label: t("اللوجستيات والتجارة الإلكترونية", "Logistics and e-commerce") },
  { id: "edtech", label: t("التقنية التعليمية", "EdTech") },
  { id: "energy", label: t("الطاقة النظيفة", "Clean energy") },
  { id: "health", label: t("التقنية الصحية", "Health tech") },
  { id: "tourism", label: t("السياحة", "Tourism") },
  { id: "fintech", label: t("التقنية المالية", "Fintech") },
]

export const SELECTION_LINE = t(
  "نحتضن الشركات التي تخدم تخصصات الجامعة وخطتها وتفتح التدريب والوظائف لخريجيها.",
  "We incubate companies that serve the university's majors and plan and open training and jobs for its graduates.",
)

/** The type, sector and academic links for each incubated company (by its id in INCUBATED / VENTURES). */
export const COMPANY_PROFILE: Record<string, { en: string; type: CompanyType; subtype: string; sector: string; stage: Txt; major: Txt; fundingSar: number; standards: Txt; curriculum: Txt }> = {
  s1: { en: "Rayy Smart Irrigation", type: "application", subtype: "digital", sector: "agtech", stage: t("خريج حاضنة · مستمرة بنمو", "Incubator graduate · growing"), major: t("الهندسة الكهربائية", "Electrical Engineering"), fundingSar: 1200000, standards: t("معيار الاعتماد 7.4: ربط الابتكار الريادي بالتنمية الإقليمية", "Accreditation standard 7.4: tying entrepreneurial innovation to regional development"), curriculum: t("دراسة حالة في مقرر ريادة الأعمال ENT-302", "A case study in the entrepreneurship course ENT-302") },
  s2: { en: "Daleel Advising", type: "knowledge", subtype: "elearning", sector: "edtech", stage: t("خريج حاضنة · في مرحلة التوسع والنمو", "Incubator graduate · scaling up"), major: t("نظم المعلومات", "Information Systems"), fundingSar: 4000000, standards: t("معيار التعلم والتعليم 3.2: الإرشاد الأكاديمي", "Teaching and learning standard 3.2: academic advising"), curriculum: t("مشروع تخرج مشترك في مقرر IS-499", "A joint graduation project in IS-499") },
  s3: { en: "Rihlati", type: "application", subtype: "vision", sector: "tourism", stage: t("خريج حاضنة · في مرحلة التوسع والنمو", "Incubator graduate · scaling up"), major: t("إدارة الأعمال", "Business Administration"), fundingSar: 0, standards: t("معيار الشراكة المجتمعية 5.1", "Community partnership standard 5.1"), curriculum: t("حالة في مقرر التسويق الرقمي MKT-410", "A case in the digital marketing course MKT-410") },
  s5: { en: "Shamsa Coatings", type: "application", subtype: "spinoff", sector: "energy", stage: t("في البرنامج · نموذج تجاري", "In the programme · commercial pilot"), major: t("الهندسة الكهربائية", "Electrical Engineering"), fundingSar: 500000, standards: t("معيار البحث العلمي 6.3: تسويق مخرجات البحث", "Research standard 6.3: commercialising research outputs"), curriculum: t("وحدة جديدة في مقرر أنظمة الطاقة EE-441", "A new unit in the power systems course EE-441") },
  s6: { en: "Wasfa Health", type: "application", subtype: "digital", sector: "health", stage: t("في البرنامج · أول عملاء", "In the programme · first customers"), major: t("المعلوماتية الصحية", "Health Informatics"), fundingSar: 800000, standards: t("معيار الشراكة المجتمعية 5.1", "Community partnership standard 5.1"), curriculum: t("تدريب ميداني في مقرر HI-390", "Field training in HI-390") },
  s7: { en: "Raseed Books", type: "knowledge", subtype: "consulting", sector: "fintech", stage: t("مؤرشفة", "Archived"), major: t("المحاسبة", "Accounting"), fundingSar: 300000, standards: t("معيار البحث العلمي 6.3", "Research standard 6.3"), curriculum: t("حالة في مقرر نظم المعلومات المحاسبية ACC-350", "A case in accounting information systems ACC-350") },
  s4: { en: "Mirsal Delivery", type: "application", subtype: "industrial", sector: "logistics", stage: t("قيد التسجيل", "Being registered"), major: t("الهندسة المدنية", "Civil Engineering"), fundingSar: 0, standards: t("—", "—"), curriculum: t("—", "—") },
  // Incubator site portfolio ids
  rihlati: { en: "Rihlati", type: "application", subtype: "vision", sector: "tourism", stage: t("متخرجة", "Graduated"), major: t("إدارة الأعمال", "Business Administration"), fundingSar: 0, standards: t("معيار الشراكة المجتمعية 5.1", "Community partnership standard 5.1"), curriculum: t("حالة في مقرر التسويق الرقمي MKT-410", "A case in the digital marketing course MKT-410") },
  rayy: { en: "Rayy Smart Irrigation", type: "application", subtype: "digital", sector: "agtech", stage: t("بذرية", "Seed"), major: t("الهندسة الكهربائية", "Electrical Engineering"), fundingSar: 1200000, standards: t("معيار الاعتماد 7.4", "Accreditation standard 7.4"), curriculum: t("دراسة حالة في مقرر ENT-302", "A case study in ENT-302") },
  daleel: { en: "Daleel Advising", type: "knowledge", subtype: "elearning", sector: "edtech", stage: t("الجولة أ", "Series A"), major: t("نظم المعلومات", "Information Systems"), fundingSar: 4000000, standards: t("معيار التعلم والتعليم 3.2", "Teaching and learning standard 3.2"), curriculum: t("مشروع تخرج في IS-499", "A graduation project in IS-499") },
  mirsal: { en: "Mirsal Delivery", type: "application", subtype: "industrial", sector: "logistics", stage: t("في البرنامج", "In the programme"), major: t("الهندسة المدنية", "Civil Engineering"), fundingSar: 0, standards: t("—", "—"), curriculum: t("—", "—") },
}

/* ---------- «جامعتك على موك هب»: the three portals together ---------- */

export const PORTALS_SUMMARY = {
  marketing: { campaigns: 4, views: 5600, requests: 27 },
  incubator: { companies: 6, jobs: 51, funding: t("7.6 م", "7.6M") },
  coop: { trainees: 28, organisations: 9, logs: 4 },
}

export const ACADEMIC_UPDATES: { id: string; kind: "curricula" | "programmes" | "research" | "students"; title: Txt; days: number }[] = [
  { id: "au1", kind: "curricula", title: t("مقرر جديد: هندسة البيانات الضخمة", "New course: big data engineering"), days: 3 },
  { id: "au2", kind: "programmes", title: t("ماجستير الأمن السيبراني التنفيذي", "Executive master's in cyber security"), days: 11 },
  { id: "au3", kind: "research", title: t("براءة اختراع لطلاء نانوي للألواح الشمسية", "Patent for a nano-coating for solar panels"), days: 15 },
  { id: "au4", kind: "students", title: t("فريق الجامعة الأول في هاكاثون الطاقة", "University team wins the energy hackathon"), days: 20 },
]
export const UPDATE_KINDS: Record<string, Txt> = { all: t("الكل", "All"), curricula: t("المناهج", "Curricula"), programmes: t("البرامج", "Programmes"), research: t("الأبحاث", "Research"), students: t("الطلاب", "Students") }

/* ---------- Join requests from hub /universities (admin «الجامعات») ---------- */

export const JOIN_ROLES: { id: string; label: Txt }[] = [
  { id: "careers", label: t("مكتب الخريجين والتوظيف", "Career and alumni office") },
  { id: "coop", label: t("لجنة التوظيف والتدريب التعاوني", "Employment and co-op committee") },
  { id: "dean", label: t("مكتب العميد", "Dean's office") },
  { id: "other", label: t("جهة أخرى", "Other") },
]

export type JoinRequest = { id: string; university: string; otherName?: string; email: string; contact: string; role: string; message?: string; daysAgo: number; status: "new" | "invited" | "info" | "declined" }

export const SEED_JOIN_REQUESTS: JoinRequest[] = [
  { id: "jr1", university: "kfu", email: "careers@kfu.example.com", contact: "د. هالة الحربي", role: "careers", message: "نرغب في ربط مؤشرات خريجي كلية الزراعة.", daysAgo: 1, status: "new" },
  { id: "jr2", university: "qu", email: "coop@qu.example.com", contact: "أ. ماجد الرشيدي", role: "coop", daysAgo: 4, status: "info" },
  { id: "jr3", university: "pmu", email: "dean.cs@pmu.example.com", contact: "د. سامي العتيبي", role: "dean", message: "نود عرضاً لفريق العمادة الشهر القادم.", daysAgo: 9, status: "invited" },
]

/** "n points below the Vision 2030 target", or reached. */
export function VISION_2030_TARGET_LINE(gap: number): Txt {
  return gap > 0 ? t(`${gap} نقاط دون مستهدف رؤية 2030 للتوظيف`, `${gap} points below the Vision 2030 employment target`) : t("بلغت مستهدف رؤية 2030 للتوظيف", "Reached the Vision 2030 employment target")
}

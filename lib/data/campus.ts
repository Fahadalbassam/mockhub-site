import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/* ---------- Co-op (student's own file) ---------- */

export type LogState = "draft" | "submitted" | "approved" | "returned"
export const LOG_STATES: Record<LogState, Txt> = {
  draft: t("مسودة", "Draft"),
  submitted: t("بانتظار الاعتماد", "Waiting for approval"),
  approved: t("معتمد", "Approved"),
  returned: t("أعيد للتعديل", "Returned"),
}

export const COOP = {
  provider: "namaa",
  start: t("12 أكتوبر 2026", "12 Oct 2026"),
  end: t("25 أبريل 2027", "25 Apr 2027"),
  weeks: 28,
  currentWeek: 8,
  hoursApproved: 248,
  hoursRequired: 840,
  logs: [
    { week: 8, state: "draft" as LogState, hours: 0, summary: t("لم يُكتب بعد · مستحق الخميس 11 ديسمبر", "Not written yet · due Thu 11 Dec") },
    { week: 7, state: "approved" as LogState, hours: 40, summary: t("بناء تقرير المؤشرات الشهري في Power BI", "Built the monthly KPI report in Power BI") },
    { week: 6, state: "approved" as LogState, hours: 38, summary: t("تنظيف بيانات العملاء وتوحيد الحقول", "Cleaned customer data and unified fields") },
    { week: 5, state: "returned" as LogState, hours: 32, summary: t("أعيد: أضف ما أنجزته بالأرقام", "Returned: add what you achieved in numbers") },
    { week: 4, state: "approved" as LogState, hours: 40, summary: t("ورشة تعريفية بالأنظمة الداخلية", "Induction workshop on internal systems") },
  ],
  meetings: [
    { id: "v1", kind: t("زيارة ميدانية", "Field visit"), when: t("الأربعاء 10 ديسمبر، 10:00", "Wed 10 Dec, 10:00"), state: "scheduled" as const },
    { id: "v2", kind: t("اجتماع مرئي", "Video meeting"), when: t("19 نوفمبر، 13:00", "19 Nov, 13:00"), state: "done" as const },
  ],
}

/* ---------- University ---------- */

export const DEPARTMENTS: { id: string; name: Txt; college: Txt; students: number; employed: number; programmes: number; archived?: boolean }[] = [
  { id: "d1", name: t("علوم الحاسب", "Computer Science"), college: t("كلية علوم الحاسب وتقنية المعلومات", "College of Computer Science and IT"), students: 1840, employed: 81, programmes: 3 },
  { id: "d2", name: t("نظم المعلومات", "Information Systems"), college: t("كلية علوم الحاسب وتقنية المعلومات", "College of Computer Science and IT"), students: 1260, employed: 77, programmes: 2 },
  { id: "d3", name: t("الهندسة الكهربائية", "Electrical Engineering"), college: t("كلية الهندسة", "College of Engineering"), students: 1510, employed: 74, programmes: 3 },
  { id: "d4", name: t("الهندسة المدنية", "Civil Engineering"), college: t("كلية الهندسة", "College of Engineering"), students: 1180, employed: 69, programmes: 2 },
  { id: "d5", name: t("المحاسبة", "Accounting"), college: t("كلية إدارة الأعمال", "College of Business"), students: 990, employed: 72, programmes: 2 },
  { id: "d6", name: t("إدارة الموارد البشرية", "Human Resources Management"), college: t("كلية إدارة الأعمال", "College of Business"), students: 640, employed: 63, programmes: 1 },
  { id: "d7", name: t("المعلوماتية الصحية", "Health Informatics"), college: t("كلية الصحة العامة", "College of Public Health"), students: 520, employed: 79, programmes: 1 },
]

export const UNIVERSITY_KPIS = {
  employmentRate: 74,
  employmentRatePrev: 69,
  inField: 63,
  startingSalary: 9800,
  monthsToJob: 4.2,
  vision2030Target: 80,
  byQuarter: [
    { q: t("ر1 2025", "Q1 2025"), rate: 66 }, { q: t("ر2 2025", "Q2 2025"), rate: 68 }, { q: t("ر3 2025", "Q3 2025"), rate: 69 },
    { q: t("ر4 2025", "Q4 2025"), rate: 70 }, { q: t("ر1 2026", "Q1 2026"), rate: 71 }, { q: t("ر2 2026", "Q2 2026"), rate: 72 },
    { q: t("ر3 2026", "Q3 2026"), rate: 74 },
  ],
  topEmployers: [
    { id: "ofoq", hires: 46 }, { id: "namaa", hires: 38 }, { id: "masar", hires: 31 }, { id: "waha", hires: 27 }, { id: "ruaya", hires: 19 },
  ],
  topRoles: [
    { role: t("مهندس برمجيات", "Software engineer"), hires: 58 }, { role: t("محلل بيانات", "Data analyst"), hires: 41 },
    { role: t("مهندس كهربائي", "Electrical engineer"), hires: 37 }, { role: t("محاسب", "Accountant"), hires: 29 },
  ],
  geography: [
    { city: t("الدمام والخبر والظهران", "Dammam, Khobar, Dhahran"), share: 58 }, { city: t("الرياض", "Riyadh"), share: 21 },
    { city: t("الأحساء", "Al-Ahsa"), share: 11 }, { city: t("جدة", "Jeddah"), share: 6 }, { city: t("أخرى", "Other"), share: 4 },
  ],
}

export const VERIFICATIONS: { id: string; person: string; degree: Txt; year: number; requester: Txt; days: number; state: "requested" | "approved" | "rejected" }[] = [
  { id: "v101", person: "p1", degree: t("بكالوريوس علوم الحاسب", "BSc Computer Science"), year: 2023, requester: t("نماء الرقمية", "Namaa Digital"), days: 0, state: "requested" },
  { id: "v102", person: "p7", degree: t("بكالوريوس إدارة الموارد البشرية", "BSc Human Resources Management"), year: 2024, requester: t("تمكين للموارد البشرية", "Tamkeen HR"), days: 0, state: "requested" },
  { id: "v103", person: "p9", degree: t("إفادة قيد: نظم المعلومات", "Enrolment letter: Information Systems"), year: 2026, requester: t("الطالبة نفسها", "The student"), days: 1, state: "requested" },
  { id: "v104", person: "p6", degree: t("بكالوريوس هندسة الحاسب", "BSc Computer Engineering"), year: 2020, requester: t("مجموعة الواحة للتقنية", "Al Waha Technology Group"), days: 3, state: "approved" },
  { id: "v105", person: "p10", degree: t("بكالوريوس الهندسة المدنية", "BSc Civil Engineering"), year: 2022, requester: t("رواسي للاستشارات", "Rawasi Consultants"), days: 6, state: "rejected" },
]

export const UPDATES: { id: string; kind: Txt; title: Txt; state: "draft" | "published" | "unpublished"; days: number }[] = [
  { id: "up1", kind: t("المناهج", "Curricula"), title: t("مقرر جديد: هندسة البيانات الضخمة", "New course: big data engineering"), state: "published", days: 3 },
  { id: "up2", kind: t("برامج جديدة", "New programmes"), title: t("ماجستير الأمن السيبراني التنفيذي", "Executive master's in cyber security"), state: "published", days: 11 },
  { id: "up3", kind: t("إنجازات بحثية", "Research"), title: t("براءة اختراع لطلاء نانوي للألواح الشمسية", "Patent for a nano-coating for solar panels"), state: "draft", days: 1 },
  { id: "up4", kind: t("إعلانات رسمية", "Announcements"), title: t("مواعيد معرض التوظيف الربيعي", "Spring career fair dates"), state: "unpublished", days: 40 },
]

/* ---------- Incubator (university side) ---------- */

export const INCUBATOR_FIELDS: Record<string, Txt> = {
  agri: t("الزراعة الذكية", "Smart farming"),
  edtech: t("التقنية التعليمية", "EdTech"),
  tourism: t("السياحة", "Tourism"),
  logistics: t("الخدمات اللوجستية", "Logistics"),
  energy: t("الطاقة النظيفة", "Clean energy"),
  health: t("التقنية الصحية", "Health tech"),
  fintech: t("التقنية المالية", "Fintech"),
}

/** `dept` is the academic link: the department whose curriculum the startup grew out of, or "none". */
export const INCUBATED: { id: string; name: Txt; field: string; founder: Txt; cohort: string; jobs: number; funding: Txt; products: Txt; dept: string; state: "draft" | "registered" | "archived" }[] = [
  { id: "s1", name: t("رَيّ", "Rayy"), field: "agri", founder: t("فيصل الملحم", "Faisal Almulhim"), cohort: "2025", jobs: 9, funding: t("بذرية · 1٫2 مليون ر.س", "Seed · SAR 1.2M"), products: t("مستشعرات رطوبة للنخيل ولوحة ري", "Palm moisture sensors and an irrigation dashboard"), dept: "d3", state: "registered" },
  { id: "s2", name: t("دليل", "Daleel"), field: "edtech", founder: t("نورة العتيبي", "Noura Alotaibi"), cohort: "2024", jobs: 14, funding: t("الجولة أ · 4 ملايين ر.س", "Series A · SAR 4M"), products: t("منصة إرشاد أكاديمي للطلاب الجدد", "Academic advising platform for new students"), dept: "d2", state: "registered" },
  { id: "s3", name: t("رحلاتي", "Rihlati"), field: "tourism", founder: t("فريق رحلاتي", "Rihlati team"), cohort: "2023", jobs: 11, funding: t("موك هب 50٪", "MockHub 50%"), products: t("حجوزات رحلات محلية وبرامج سياحية", "Local trip bookings and tour programmes"), dept: "none", state: "registered" },
  { id: "s5", name: t("شمسة", "Shamsa"), field: "energy", founder: t("م. عبدالله الدوسري", "Eng. Abdullah Aldossari"), cohort: "2025", jobs: 6, funding: t("منحة · 500 ألف ر.س", "Grant · SAR 500K"), products: t("طلاء تبريد للألواح الشمسية", "Cooling coating for solar panels"), dept: "d3", state: "registered" },
  { id: "s6", name: t("وصفة", "Wasfa"), field: "health", founder: t("ريم الزهراني", "Reem Alzahrani"), cohort: "2026", jobs: 4, funding: t("بذرية · 800 ألف ر.س", "Seed · SAR 800K"), products: t("ربط الوصفات الطبية بالصيدليات القريبة", "Links prescriptions to nearby pharmacies"), dept: "d7", state: "registered" },
  { id: "s7", name: t("رصيد", "Raseed"), field: "fintech", founder: t("خالد العنزي", "Khalid Alanazi"), cohort: "2024", jobs: 7, funding: t("ما قبل البذرية · 300 ألف ر.س", "Pre-seed · SAR 300K"), products: t("محاسبة مبسطة للمنشآت الصغيرة متوافقة مع الفوترة الإلكترونية", "Simple bookkeeping for small firms, e-invoicing ready"), dept: "d5", state: "archived" },
  { id: "s4", name: t("مِرسال", "Mirsal"), field: "logistics", founder: t("يوسف السبيعي", "Yousef Alsubaie"), cohort: "2026", jobs: 0, funding: t("قيد التسجيل", "Being registered"), products: t("توصيل الميل الأخير في الأحساء", "Last-mile delivery in Al-Ahsa"), dept: "d4", state: "draft" },
]

/* ---------- Performance dashboard: per class, with counts so small groups can be held back ---------- */

/** No figure is shown unless at least this many people are behind it. */
export const MIN_GROUP = 10

export type Period = "2026" | "2025" | "3y"
export const PERIODS: { id: Period; label: Txt }[] = [
  { id: "2026", label: t("دفعة 2026", "Class of 2026") },
  { id: "2025", label: t("دفعة 2025", "Class of 2025") },
  { id: "3y", label: t("آخر 3 دفعات", "Last 3 classes") },
]

export const ROLE_LABELS: Record<string, Txt> = {
  swe: t("مهندس برمجيات", "Software engineer"),
  data: t("محلل بيانات", "Data analyst"),
  ee: t("مهندس كهربائي", "Electrical engineer"),
  acc: t("محاسب", "Accountant"),
  civil: t("مهندس مدني", "Civil engineer"),
  hr: t("أخصائي موارد بشرية", "HR specialist"),
  ux: t("باحث تجربة مستخدم", "UX researcher"),
}
export const SECTOR_LABELS: Record<string, Txt> = {
  tech: t("التقنية والاتصالات", "Technology and telecoms"),
  energy: t("الطاقة والمرافق", "Energy and utilities"),
  gov: t("القطاع الحكومي", "Government"),
  finance: t("المالية والمصرفية", "Finance and banking"),
  health: t("الصحة", "Healthcare"),
  construction: t("التشييد والهندسة", "Construction and engineering"),
  logistics: t("النقل والخدمات اللوجستية", "Transport and logistics"),
  media: t("الإعلام والترفيه", "Media and entertainment"),
}
export const SKILL_LABELS: Record<string, Txt> = {
  english: t("الإنجليزية في بيئة العمل", "Workplace English"),
  sql: t("SQL", "SQL"),
  python: t("Python", "Python"),
  powerbi: t("Power BI", "Power BI"),
  pm: t("إدارة المشاريع", "Project management"),
  autocad: t("AutoCAD", "AutoCAD"),
  ifrs: t("IFRS", "IFRS"),
  sap: t("SAP", "SAP"),
  nlp: t("معالجة اللغة العربية", "Arabic NLP"),
}
export const CITY_LABELS: Record<string, Txt> = {
  east: t("الدمام والخبر والظهران", "Dammam, Khobar, Dhahran"),
  riyadh: t("الرياض", "Riyadh"),
  ahsa: t("الأحساء", "Al-Ahsa"),
  jeddah: t("جدة", "Jeddah"),
  jubail: t("الجبيل", "Jubail"),
  tabuk: t("تبوك", "Tabuk"),
  abha: t("أبها", "Abha"),
}
export const SALARY_BANDS: Txt[] = [
  t("أقل من 6 آلاف", "Under 6K"), t("6–8 آلاف", "6–8K"), t("8–10 آلاف", "8–10K"), t("10–12 ألفاً", "10–12K"), t("12–15 ألفاً", "12–15K"), t("15 ألفاً فأكثر", "15K and over"),
]

type Row = { k: string; n: number }
type CheckIn = { sent: number; responded: number; employed: number; inField: number }
export type ClassData = {
  /** Graduates on the list and linked on the platform. */
  tracked: number
  employed: number
  inField: number
  salaryShared: number
  salaryMedian: number
  monthsToJob: number
  employers: Row[]
  roles: Row[]
  sectors: Row[]
  skills: Row[]
  cities: Row[]
  salaryBands: number[]
  checkins: { m3: CheckIn; m12?: CheckIn }
}

export const CLASSES: Record<"2024" | "2025" | "2026", ClassData> = {
  "2026": {
    tracked: 6120, employed: 4529, inField: 2853, salaryShared: 1240, salaryMedian: 9800, monthsToJob: 4.2,
    employers: [{ k: "ofoq", n: 46 }, { k: "namaa", n: 38 }, { k: "masar", n: 31 }, { k: "waha", n: 27 }, { k: "ruaya", n: 19 }, { k: "rawasi", n: 8 }],
    roles: [{ k: "swe", n: 58 }, { k: "data", n: 41 }, { k: "ee", n: 37 }, { k: "acc", n: 29 }, { k: "civil", n: 17 }, { k: "ux", n: 7 }],
    sectors: [{ k: "tech", n: 1310 }, { k: "energy", n: 980 }, { k: "gov", n: 720 }, { k: "finance", n: 540 }, { k: "health", n: 470 }, { k: "construction", n: 380 }, { k: "logistics", n: 120 }, { k: "media", n: 9 }],
    skills: [{ k: "english", n: 1450 }, { k: "sql", n: 1210 }, { k: "python", n: 980 }, { k: "powerbi", n: 760 }, { k: "pm", n: 540 }, { k: "autocad", n: 410 }, { k: "ifrs", n: 330 }, { k: "nlp", n: 9 }],
    cities: [{ k: "east", n: 2627 }, { k: "riyadh", n: 951 }, { k: "ahsa", n: 498 }, { k: "jeddah", n: 272 }, { k: "jubail", n: 139 }, { k: "tabuk", n: 8 }, { k: "abha", n: 6 }],
    salaryBands: [74, 212, 389, 301, 188, 76],
    checkins: { m3: { sent: 7640, responded: 4890, employed: 3420, inField: 2120 } },
  },
  "2025": {
    tracked: 6480, employed: 4471, inField: 2727, salaryShared: 1610, salaryMedian: 9400, monthsToJob: 4.9,
    employers: [{ k: "namaa", n: 41 }, { k: "ofoq", n: 39 }, { k: "waha", n: 30 }, { k: "masar", n: 22 }, { k: "tamkeen", n: 14 }, { k: "ruaya", n: 9 }],
    roles: [{ k: "swe", n: 49 }, { k: "ee", n: 40 }, { k: "data", n: 33 }, { k: "acc", n: 31 }, { k: "hr", n: 12 }, { k: "civil", n: 9 }],
    sectors: [{ k: "tech", n: 1180 }, { k: "energy", n: 1020 }, { k: "gov", n: 810 }, { k: "finance", n: 520 }, { k: "health", n: 430 }, { k: "construction", n: 410 }, { k: "logistics", n: 101 }],
    skills: [{ k: "english", n: 1390 }, { k: "sql", n: 1050 }, { k: "autocad", n: 620 }, { k: "python", n: 610 }, { k: "powerbi", n: 540 }, { k: "sap", n: 430 }, { k: "pm", n: 400 }],
    cities: [{ k: "east", n: 2545 }, { k: "riyadh", n: 1003 }, { k: "ahsa", n: 512 }, { k: "jeddah", n: 251 }, { k: "jubail", n: 152 }, { k: "abha", n: 8 }],
    salaryBands: [121, 298, 502, 380, 221, 88],
    checkins: { m3: { sent: 7410, responded: 4520, employed: 2940, inField: 1760 }, m12: { sent: 7410, responded: 3980, employed: 3060, inField: 1930 } },
  },
  "2024": {
    tracked: 5820, employed: 3783, inField: 2270, salaryShared: 1340, salaryMedian: 9100, monthsToJob: 5.4,
    employers: [{ k: "ofoq", n: 33 }, { k: "namaa", n: 27 }, { k: "waha", n: 21 }, { k: "rawasi", n: 16 }, { k: "masar", n: 11 }],
    roles: [{ k: "ee", n: 36 }, { k: "swe", n: 34 }, { k: "acc", n: 26 }, { k: "data", n: 19 }, { k: "civil", n: 14 }],
    sectors: [{ k: "energy", n: 990 }, { k: "tech", n: 870 }, { k: "gov", n: 760 }, { k: "construction", n: 450 }, { k: "finance", n: 400 }, { k: "health", n: 313 }],
    skills: [{ k: "english", n: 1180 }, { k: "autocad", n: 690 }, { k: "sql", n: 640 }, { k: "sap", n: 470 }, { k: "python", n: 380 }, { k: "pm", n: 350 }],
    cities: [{ k: "east", n: 2210 }, { k: "riyadh", n: 820 }, { k: "ahsa", n: 430 }, { k: "jeddah", n: 190 }, { k: "jubail", n: 126 }, { k: "tabuk", n: 7 }],
    salaryBands: [112, 270, 418, 310, 166, 64],
    checkins: { m3: { sent: 7050, responded: 4090, employed: 2500, inField: 1450 }, m12: { sent: 7050, responded: 3610, employed: 2710, inField: 1650 } },
  },
}

/** Employment rate of the three classes before the window, for the "last 3 classes" comparison. */
export const RATE_BEFORE_WINDOW = 61

/** University-wide employment rate by quarter, Q1 2024 to Q3 2026. */
export const QUARTERS: { q: Txt; rate: number; year: number }[] = [
  { q: t("ر1 2024", "Q1 2024"), rate: 62, year: 2024 }, { q: t("ر2 2024", "Q2 2024"), rate: 63, year: 2024 }, { q: t("ر3 2024", "Q3 2024"), rate: 64, year: 2024 },
  { q: t("ر4 2024", "Q4 2024"), rate: 65, year: 2024 }, { q: t("ر1 2025", "Q1 2025"), rate: 66, year: 2025 }, { q: t("ر2 2025", "Q2 2025"), rate: 68, year: 2025 },
  { q: t("ر3 2025", "Q3 2025"), rate: 69, year: 2025 }, { q: t("ر4 2025", "Q4 2025"), rate: 70, year: 2025 }, { q: t("ر1 2026", "Q1 2026"), rate: 71, year: 2026 },
  { q: t("ر2 2026", "Q2 2026"), rate: 72, year: 2026 }, { q: t("ر3 2026", "Q3 2026"), rate: 74, year: 2026 },
]

export const VISION_2030_TARGET = 80

/** Programme accreditation, kept by the university office. */
export const ACCREDITATION: { id: string; scope: Txt; body: Txt; state: "accredited" | "candidate" | "review"; until: Txt }[] = [
  { id: "a1", scope: t("الجامعة (اعتماد مؤسسي)", "The university (institutional)"), body: t("المركز الوطني للتقويم والاعتماد الأكاديمي", "NCAAA"), state: "accredited", until: t("حتى 2029", "Until 2029") },
  { id: "a2", scope: t("علوم الحاسب", "Computer Science"), body: t("ABET", "ABET"), state: "accredited", until: t("حتى 2030", "Until 2030") },
  { id: "a3", scope: t("الهندسة الكهربائية", "Electrical Engineering"), body: t("ABET", "ABET"), state: "accredited", until: t("حتى 2028", "Until 2028") },
  { id: "a4", scope: t("الهندسة المدنية", "Civil Engineering"), body: t("ABET", "ABET"), state: "review", until: t("زيارة المراجعين مارس 2027", "Reviewers visit March 2027") },
  { id: "a5", scope: t("كلية إدارة الأعمال", "College of Business"), body: t("AACSB", "AACSB"), state: "candidate", until: t("مرشحة منذ 2025", "Candidate since 2025") },
  { id: "a6", scope: t("المعلوماتية الصحية", "Health Informatics"), body: t("المركز الوطني للتقويم والاعتماد الأكاديمي", "NCAAA"), state: "review", until: t("قُدمت الدراسة الذاتية نوفمبر 2026", "Self-study sent November 2026") },
]

/* ---------- Thesis campaigns: who in the faculty submitted them, and which department owns them ---------- */

export const THESIS_ORIGIN: Record<string, { dept: string; by?: Txt }> = {
  cp13: { dept: "d1", by: t("م. سارة العتيبي", "Eng. Sara Alotaibi") },
  cp9: { dept: "d3", by: t("د. سلمان الغامدي", "Dr. Salman Alghamdi") },
  cp10: { dept: "d4", by: t("م. ريم الحسن", "Eng. Reem Alhassan") },
  cp11: { dept: "d1" },
  cp12: { dept: "d3", by: t("د. منيرة العمير", "Dr. Muneera Alomair") },
}

/* ---------- Co-op: visits and evaluations shared by the office and supervisors ---------- */

export type VisitState = "requested" | "scheduled" | "done" | "cancelled"
export type CoopVisit = { id: string; person: string; kind: "visit" | "video"; when: Txt; at?: number; state: VisitState; outcome?: Txt; by: Txt; series?: string; reason?: Txt }

export const SEED_VISITS: CoopVisit[] = [
  { id: "v1", person: "p9", kind: "visit", when: t("الأربعاء 10 ديسمبر، 10:00", "Wed 10 Dec, 10:00"), state: "scheduled", by: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain") },
  { id: "v2", person: "p7", kind: "video", when: t("الأربعاء 17 ديسمبر، 13:00", "Wed 17 Dec, 13:00"), state: "scheduled", by: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain") },
  { id: "v3", person: "p4", kind: "video", when: t("طلبه الطالب · أي يوم هذا الأسبوع", "Requested by the student · any day this week"), state: "requested", by: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain") },
  { id: "v5", person: "p11", kind: "visit", when: t("الأحد 14 ديسمبر، 12:00", "Sun 14 Dec, 12:00"), state: "scheduled", by: t("وحدة التدريب التعاوني", "Co-op unit") },
  { id: "v4", person: "p12", kind: "visit", when: t("26 نوفمبر", "26 Nov"), state: "done", outcome: t("بيئة تدريب ممتازة، مشرف متابع، ومهام مناسبة للمستوى.", "Excellent training setting, an attentive supervisor, and tasks fit for the level."), by: t("د. نوف القحطاني", "Dr. Nouf Alqahtani") },
]

export const EVAL_CRITERIA: { id: string; label: Txt }[] = [
  { id: "commitment", label: t("الالتزام والحضور", "Commitment and attendance") },
  { id: "technical", label: t("المهارات التقنية", "Technical skills") },
  { id: "teamwork", label: t("العمل مع الفريق والتواصل", "Teamwork and communication") },
  { id: "initiative", label: t("المبادرة وحل المشكلات", "Initiative and problem solving") },
  { id: "quality", label: t("جودة العمل", "Quality of work") },
]
export const EVAL_GRADES: Record<string, Txt> = {
  excellent: t("ممتاز", "Excellent"),
  vgood: t("جيد جداً", "Very good"),
  good: t("جيد", "Good"),
  pass: t("مقبول", "Pass"),
  fail: t("غير مجتاز", "Not passed"),
}
export type CoopEvaluation = { id: string; person: string; kind: "mid" | "final"; scores: Record<string, number>; grade?: string; comment: Txt; by: Txt; date: Txt; state: "draft" | "submitted" }

export const SEED_EVALUATIONS: CoopEvaluation[] = [
  { id: "e1", person: "p11", kind: "mid", scores: { commitment: 5, technical: 4, teamwork: 4, initiative: 4, quality: 5 }, comment: t("تتقن التسويات البنكية وأُسند إليها إقفال الشهر بإشراف محدود. تحتاج تدريباً أكثر على SAP.", "Handles bank reconciliations well and was given the month-end close with light supervision. Needs more practice in SAP."), by: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain"), date: t("1 ديسمبر 2026", "1 Dec 2026"), state: "submitted" },
]

/** Mid-term is due by week 14, the final at the end (week 28). */
export const EVAL_DUE = { mid: 14, final: 28 }

/** Courses a faculty member can supervise; asked at onboarding. */
export const SUPERVISED_COURSES: { id: string; label: Txt }[] = [
  { id: "coop490", label: t("التدريب التعاوني (490)", "Co-op training (490)") },
  { id: "summer390", label: t("التدريب الصيفي (390)", "Summer training (390)") },
  { id: "capstone499", label: t("مشروع التخرج (499)", "Graduation project (499)") },
  { id: "seminar498", label: t("الحلقة البحثية (498)", "Research seminar (498)") },
  { id: "thesis600", label: t("رسائل الماجستير (600)", "Master's theses (600)") },
]

/* ---------- Dashboard helpers ---------- */

const sumRows = (lists: Row[][]): Row[] => {
  const m = new Map<string, number>()
  lists.flat().forEach((r) => m.set(r.k, (m.get(r.k) ?? 0) + r.n))
  return [...m.entries()].map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n)
}
const sumCheck = (xs: CheckIn[]): CheckIn => xs.reduce((a, c) => ({ sent: a.sent + c.sent, responded: a.responded + c.responded, employed: a.employed + c.employed, inField: a.inField + c.inField }), { sent: 0, responded: 0, employed: 0, inField: 0 })

export type PeriodData = ClassData & {
  rate: number
  prevRate: number
  prevLabel: Txt
  trend: { q: Txt; rate: number }[]
  /** Which classes the 12-month check-in covers, or when it goes out. */
  m12Note: Txt
}

/** The dashboard's figures for a period: one class, or the last three added together. */
export function periodData(period: Period): PeriodData {
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)
  if (period !== "3y") {
    const c = CLASSES[period]
    const prev = CLASSES[period === "2026" ? "2025" : "2024"]
    return {
      ...c,
      rate: pct(c.employed, c.tracked),
      prevRate: pct(prev.employed, prev.tracked),
      prevLabel: period === "2026" ? t("عن دفعة 2025", "on the class of 2025") : t("عن دفعة 2024", "on the class of 2024"),
      trend: QUARTERS.filter((q) => q.year >= Number(period) - 1),
      m12Note: c.checkins.m12 ? t(`دفعة ${period}`, `Class of ${period}`) : t("تُرسل في يونيو 2027، بعد عام من التخرج", "Goes out in June 2027, a year after graduation"),
    }
  }
  const cs = [CLASSES["2024"], CLASSES["2025"], CLASSES["2026"]]
  const tracked = cs.reduce((n, c) => n + c.tracked, 0)
  const employed = cs.reduce((n, c) => n + c.employed, 0)
  const shared = cs.reduce((n, c) => n + c.salaryShared, 0)
  const m12s = cs.flatMap((c) => (c.checkins.m12 ? [c.checkins.m12] : []))
  return {
    tracked,
    employed,
    inField: cs.reduce((n, c) => n + c.inField, 0),
    salaryShared: shared,
    salaryMedian: Math.round(cs.reduce((n, c) => n + c.salaryMedian * c.salaryShared, 0) / shared / 50) * 50,
    monthsToJob: Math.round((cs.reduce((n, c) => n + c.monthsToJob * c.tracked, 0) / tracked) * 10) / 10,
    employers: sumRows(cs.map((c) => c.employers)),
    roles: sumRows(cs.map((c) => c.roles)),
    sectors: sumRows(cs.map((c) => c.sectors)),
    skills: sumRows(cs.map((c) => c.skills)),
    cities: sumRows(cs.map((c) => c.cities)),
    salaryBands: SALARY_BANDS.map((_, i) => cs.reduce((n, c) => n + c.salaryBands[i], 0)),
    checkins: { m3: sumCheck(cs.map((c) => c.checkins.m3)), m12: sumCheck(m12s) },
    rate: pct(employed, tracked),
    prevRate: RATE_BEFORE_WINDOW,
    prevLabel: t("عن الدفعات الثلاث السابقة", "on the three classes before"),
    trend: QUARTERS,
    m12Note: t("دفعتا 2024 و2025؛ دفعة 2026 في يونيو 2027", "Classes of 2024 and 2025; 2026 follows in June 2027"),
  }
}

/**
 * Holds back any group with fewer than MIN_GROUP people. Small groups are merged into
 * one "other" row when a label is given and the merged row reaches the minimum; otherwise
 * they are left out. `held` counts the groups that no longer show on their own.
 */
export function guardSmall<T extends { n: number }>(rows: T[], other?: (n: number) => T): { rows: T[]; held: number; merged: boolean } {
  const big = rows.filter((r) => r.n >= MIN_GROUP)
  const small = rows.filter((r) => r.n < MIN_GROUP)
  const rest = small.reduce((n, r) => n + r.n, 0)
  if (small.length && other && rest >= MIN_GROUP) return { rows: [...big, other(rest)], held: small.length, merged: true }
  return { rows: big, held: small.length, merged: false }
}

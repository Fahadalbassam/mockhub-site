import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/* ---------- The signed-in person's profile (pre-filled, editable) ---------- */

export type Entry = { id: string; title: Txt; org: Txt; period: Txt; note?: Txt }

export const PROFILE = {
  bio: t(
    "أبني واجهات عربية سريعة وسهلة الوصول. عملت على لوحات خدمات حكومية ومتاجر إلكترونية، وأهتم بالتفاصيل التي يلاحظها المستخدم.",
    "I build fast, accessible Arabic interfaces. I've worked on government service dashboards and online stores, and I care about the details users notice.",
  ),
  skills: ["React", "TypeScript", "Next.js", "Tailwind", "Figma", "SQL"],
  experience: [
    { id: "x1", title: t("مطورة واجهات أمامية", "Front-end developer"), org: t("سحاب للحلول السحابية", "Sahab Cloud Solutions"), period: t("2024 – الآن", "2024 – now"), note: t("خفّضت زمن تحميل لوحة العملاء 38%", "Cut the customer dashboard load time by 38%") },
    { id: "x2", title: t("متدربة تعاونية", "Co-op trainee"), org: t("نماء الرقمية", "Namaa Digital"), period: t("2023", "2023"), note: t("بنيت مكونات نظام التصميم العربي", "Built components for the Arabic design system") },
  ] as Entry[],
  education: [
    { id: "e1", title: t("بكالوريوس علوم الحاسب", "BSc Computer Science"), org: t("جامعة الإمام عبدالرحمن بن فيصل", "Imam Abdulrahman Bin Faisal University"), period: t("2019 – 2023", "2019 – 2023"), note: t("مرتبة الشرف الثانية", "Second-class honours") },
  ] as Entry[],
  projects: [
    { id: "p1", title: t("لوحة الخدمات البلدية", "Municipal services dashboard"), org: t("مشروع تخرج", "Graduation project"), period: t("2023", "2023"), note: t("يستخدمها 3 بلديات في الشرقية", "Used by 3 municipalities in the Eastern Province") },
    { id: "p2", title: t("تطبيق مواعيد العيادات", "Clinic booking app"), org: t("فريق رَوْح", "Rawh team"), period: t("2025", "2025") },
  ] as Entry[],
  certificates: [
    { id: "c1", title: t("AWS Cloud Practitioner", "AWS Cloud Practitioner"), org: t("أمازون لخدمات الويب", "Amazon Web Services"), period: t("2025", "2025") },
    { id: "c2", title: t("أساسيات تجربة المستخدم", "UX foundations"), org: t("أكاديمية طويق", "Tuwaiq Academy"), period: t("2024", "2024") },
  ] as Entry[],
  preferences: {
    types: ["full", "hybrid"],
    cities: ["khobar", "dammam", "riyadh"],
    salary: 12000,
    available: t("خلال شهر", "Within a month"),
  },
}

/* ---------- CV analysis ---------- */

export const CV_FEEDBACK: { id: string; level: "fix" | "improve" | "good"; title: Txt; fix: Txt }[] = [
  { id: "f1", level: "fix", title: t("لا توجد إنجازات قابلة للقياس أو أرقام", "No measurable achievements or numbers"), fix: t("أضف رقماً لكل إنجاز: نسبة، وقت، عدد مستخدمين.", "Add a number to each achievement: a percentage, time saved, number of users.") },
  { id: "f2", level: "fix", title: t("قسم المهارات صورة لا يقرأها نظام الفرز", "The skills section is an image the ATS can't read"), fix: t("اكتب المهارات نصاً عادياً مفصولاً بفواصل.", "Write skills as plain text separated by commas.") },
  { id: "f3", level: "improve", title: t("الملخص أطول من 6 أسطر", "The summary is longer than 6 lines"), fix: t("اختصره إلى سطرين أو ثلاثة عن دورك القادم.", "Cut it to two or three lines about your next role.") },
  { id: "f4", level: "good", title: t("التواريخ واضحة ومتسقة", "Dates are clear and consistent"), fix: t("لا شيء مطلوب.", "Nothing needed.") },
  { id: "f5", level: "good", title: t("ملف PDF بنص قابل للنسخ", "PDF with selectable text"), fix: t("لا شيء مطلوب.", "Nothing needed.") },
]

/* ---------- Supervisor (faculty) ---------- */

export type Trainee = { id: string; person: string; provider: string; week: number; hours: number; required: number; pending: number; next: Txt; status: "on-track" | "attention" }

export const TRAINEES: Trainee[] = [
  { id: "tr1", person: "p9", provider: "namaa", week: 8, hours: 248, required: 840, pending: 1, next: t("زيارة ميدانية الأربعاء 10 ديسمبر", "Field visit Wed 10 Dec"), status: "on-track" },
  { id: "tr2", person: "p12", provider: "ofoq", week: 8, hours: 262, required: 840, pending: 1, next: t("سجل الأسبوع الثامن", "Week 8 log"), status: "on-track" },
  { id: "tr3", person: "p4", provider: "ofoq", week: 7, hours: 190, required: 840, pending: 2, next: t("سجلان متأخران", "Two logs overdue"), status: "attention" },
  { id: "tr4", person: "p7", provider: "tamkeen", week: 8, hours: 251, required: 840, pending: 0, next: t("اجتماع مرئي 17 ديسمبر", "Video meeting 17 Dec"), status: "on-track" },
]

export const PENDING_LOGS: { id: string; trainee: string; week: number; hours: number; summary: Txt; days: number }[] = [
  { id: "l1", trainee: "tr1", week: 8, hours: 40, summary: t("أكملت تقرير المؤشرات الشهري وأضفت مقارنة بالربع السابق. وفّر التقرير 6 ساعات أسبوعياً على الفريق.", "Finished the monthly KPI report and added a comparison with last quarter. It saves the team 6 hours a week."), days: 0 },
  { id: "l2", trainee: "tr2", week: 8, hours: 38, summary: t("دراسة أحمال لمحطة فرعية، وحضرت مراجعة التصميم مع المقاول.", "Load study for a substation, and attended the design review with the contractor."), days: 1 },
  { id: "l3", trainee: "tr3", week: 6, hours: 36, summary: t("تدريب على PVsyst ونمذجة أول نظام شمسي.", "PVsyst training and modelling a first solar system."), days: 9 },
  { id: "l4", trainee: "tr3", week: 7, hours: 40, summary: t("زيارة موقع مشروع الطاقة الشمسية في الأحساء.", "Site visit to the solar project in Al-Ahsa."), days: 2 },
]

export const VISITS: { id: string; trainee: string; kind: Txt; when: Txt; state: "requested" | "scheduled" | "done" | "cancelled"; outcome?: Txt }[] = [
  { id: "v1", trainee: "tr1", kind: t("زيارة ميدانية", "Field visit"), when: t("الأربعاء 10 ديسمبر، 10:00", "Wed 10 Dec, 10:00"), state: "scheduled" },
  { id: "v2", trainee: "tr4", kind: t("اجتماع مرئي", "Video meeting"), when: t("الأربعاء 17 ديسمبر، 13:00", "Wed 17 Dec, 13:00"), state: "scheduled" },
  { id: "v3", trainee: "tr3", kind: t("اجتماع مرئي", "Video meeting"), when: t("طلبه الطالب · أي يوم هذا الأسبوع", "Requested by the student · any day this week"), state: "requested" },
  { id: "v4", trainee: "tr2", kind: t("زيارة ميدانية", "Field visit"), when: t("26 نوفمبر", "26 Nov"), state: "done", outcome: t("بيئة تدريب ممتازة، مشرف متابع، ومهام مناسبة للمستوى.", "Excellent training setting, an attentive supervisor, and tasks fit for the level.") },
]

/* ---------- Investor space ---------- */

export const INVESTMENTS: { id: string; name: Txt; stake: Txt; amount: number; date: Txt; status: Txt }[] = [
  { id: "in1", name: t("رحلاتي", "Rihlati"), stake: t("حصة 6%", "6% stake"), amount: 750000, date: t("مارس 2026", "March 2026"), status: t("نشط", "Active") },
  { id: "in2", name: t("حاضنة موك هب · دفعة 2026", "MockHub incubator · 2026 cohort"), stake: t("صندوق مشترك", "Co-investment pool"), amount: 400000, date: t("سبتمبر 2026", "September 2026"), status: t("نشط", "Active") },
  { id: "in3", name: t("وظائف موك هب", "MockHub Jobs"), stake: t("التزام الجولة القادمة", "Next-round commitment"), amount: 1200000, date: t("الربع الأول 2027", "Q1 2027"), status: t("التزام", "Commitment") },
]

export const PORTFOLIO_UPDATES: { id: string; company: Txt; title: Txt; body: Txt; date: Txt; figure?: Txt }[] = [
  { id: "u1", company: t("رحلاتي", "Rihlati"), title: t("تحديث الربع الثالث", "Q3 update"), body: t("تجاوزت الحجوزات 2,400 حجز في الربع، ودخلت المنصة الطائف بعد الأحساء والشرقية.", "Bookings passed 2,400 in the quarter, and the platform launched in Taif after Al-Ahsa and the Eastern Province."), date: t("7 ديسمبر 2026", "7 Dec 2026"), figure: t("الإيراد +31% عن الربع السابق", "Revenue +31% on last quarter") },
  { id: "u2", company: t("رَيّ", "Rayy"), title: t("أول عقد مع مزارع الأحساء", "First contract with Al-Ahsa farms"), body: t("وقّعت رَيّ عقد تركيب 120 مستشعراً لدى جمعية مزارعي النخيل.", "Rayy signed a contract to install 120 sensors with the palm growers' association."), date: t("28 نوفمبر 2026", "28 Nov 2026") },
  { id: "u3", company: t("وظائف موك هب", "MockHub Jobs"), title: t("شراكة جامعية جديدة", "A new university partnership"), body: t("انضمت جامعة الملك فيصل إلى المنصة، ليصبح عدد الجامعات الشريكة سبعاً.", "King Faisal University joined the platform, bringing partner universities to seven."), date: t("20 نوفمبر 2026", "20 Nov 2026"), figure: t("7 جامعات شريكة", "7 partner universities") },
]

export const DOCUMENTS: { id: string; name: string; kind: Txt; date: Txt; size: string }[] = [
  { id: "d1", name: "rihlati-q3-2026.pdf", kind: t("تقرير ربعي", "Quarterly report"), date: t("7 ديسمبر 2026", "7 Dec 2026"), size: "2.4 MB" },
  { id: "d2", name: "mockhub-incubator-annual-2026.pdf", kind: t("تقرير سنوي", "Annual report"), date: t("5 ديسمبر 2026", "5 Dec 2026"), size: "5.1 MB" },
  { id: "d3", name: "investment-agreement-rihlati.pdf", kind: t("اتفاقية استثمار", "Investment agreement"), date: t("12 مارس 2026", "12 Mar 2026"), size: "860 KB" },
  { id: "d4", name: "cap-table-2026.xlsx", kind: t("جدول الملكية", "Cap table"), date: t("1 أكتوبر 2026", "1 Oct 2026"), size: "120 KB" },
]

export const INVESTOR_MEETINGS: { id: string; title: Txt; when: Txt; with: Txt; state: "scheduled" | "done" | "requested" }[] = [
  { id: "mt1", title: t("اجتماع متابعة ربعي", "Quarterly follow-up"), when: t("الأحد 14 ديسمبر، 10:00", "Sun 14 Dec, 10:00"), with: t("فريق موك هب", "MockHub team"), state: "scheduled" },
  { id: "mt2", title: t("عرض خطة جولة وظائف موك هب", "MockHub Jobs round plan"), when: t("يناير 2027 · بانتظار التأكيد", "January 2027 · awaiting confirmation"), with: t("فريق موك هب", "MockHub team"), state: "requested" },
  { id: "mt3", title: t("زيارة مكتب الرياض", "Visit to the Riyadh office"), when: t("2 سبتمبر 2026", "2 Sep 2026"), with: t("فريق موك هب", "MockHub team"), state: "done" },
]

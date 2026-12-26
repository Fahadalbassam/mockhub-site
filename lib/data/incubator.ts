import { t } from "./core"
import type { Txt } from "@/lib/i18n"

export type Venture = { id: string; name: Txt; field: Txt; line: Txt; cohort: string; stage: Txt; jobs: number; funding: Txt; mockhub?: Txt; story: Txt[] }

export const VENTURES: Venture[] = [
  {
    id: "rihlati", name: t("رحلاتي", "Rihlati"), field: t("السياحة", "Tourism"), cohort: "2023", stage: t("متخرجة", "Graduated"), jobs: 11,
    funding: t("حصة موك هب 50%", "MockHub holds 50%"), mockhub: t("موك هب شريك بنسبة 50%", "MockHub is a 50% partner"),
    line: t("تجارب سياحية محلية في الأحساء والمنطقة الشرقية.", "Local travel experiences in Al-Ahsa and the Eastern Province."),
    story: [t("بدأت باسم منصة رحلاتي، وانضمت إلى الحاضنة في 2023.", "It began as the Rihlati platform and joined the incubator in 2023."), t("تعمل اليوم مع 40 مرشداً محلياً وتخدم الزوار من دول الخليج.", "It now works with 40 local guides and serves visitors from across the Gulf.")],
  },
  { id: "rayy", name: t("رَيّ", "Rayy"), field: t("الزراعة الذكية", "Smart farming"), cohort: "2025", stage: t("بذرية", "Seed"), jobs: 9, funding: t("1.2 مليون ر.س", "SAR 1.2M"), line: t("ري ذكي لمزارع النخيل بمستشعرات منخفضة التكلفة.", "Smart irrigation for palm farms with low-cost sensors."), story: [t("مشروع تخرج من جامعة الملك فيصل تحول إلى شركة.", "A KFU graduation project that became a company.")] },
  { id: "daleel", name: t("دليل", "Daleel"), field: t("التقنية التعليمية", "EdTech"), cohort: "2024", stage: t("الجولة أ", "Series A"), jobs: 14, funding: t("4 ملايين ر.س", "SAR 4M"), line: t("إرشاد مهني لطلاب الثانوية مبني على بيانات السوق.", "Career guidance for high-school students built on market data."), story: [t("يستخدم مؤشرات وظائف موك هب لاقتراح التخصصات.", "Uses MockHub Jobs indicators to suggest majors.")] },
  { id: "mirsal", name: t("مِرسال", "Mirsal"), field: t("الخدمات اللوجستية", "Logistics"), cohort: "2026", stage: t("في البرنامج", "In the programme"), jobs: 3, funding: t("منحة الحاضنة", "Incubator grant"), line: t("توصيل الميل الأخير بين قرى الأحساء.", "Last-mile delivery between Al-Ahsa's villages."), story: [t("في الشهر الرابع من برنامج الاحتضان.", "Four months into the incubation programme.")] },
]

export const PROGRAMMES: { id: string; title: Txt; who: Txt; length: Txt; gives: Txt[] }[] = [
  { id: "ideas", title: t("مسار الأفكار", "Ideas track"), who: t("أفراد وطلاب لديهم فكرة", "Individuals and students with an idea"), length: t("12 أسبوعاً", "12 weeks"), gives: [t("مرشد أسبوعي", "A weekly mentor"), t("نموذج أولي", "A first prototype"), t("يوم عرض أمام الشركاء", "A showcase day for partners")] },
  { id: "startups", title: t("مسار الشركات الناشئة", "Startups track"), who: t("شركات في سنتها الأولى", "Companies in their first year"), length: t("6 أشهر", "6 months"), gives: [t("مكتب في الرياض", "Office space in Riyadh"), t("منحة تشغيل", "An operating grant"), t("وصول لمستثمري موك هب", "Access to MockHub's investors")] },
  { id: "research", title: t("مسار الأبحاث", "Research track"), who: t("باحثون وجامعات", "Researchers and universities"), length: t("حسب البحث", "Depends on the research"), gives: [t("شريك صناعي", "An industry partner"), t("ترخيص براءة الاختراع", "Patent licensing"), t("تجربة ميدانية", "A field trial")] },
]

/* ---------- Research submissions ---------- */

export const RESEARCH_KINDS: { id: string; label: Txt; line: Txt }[] = [
  { id: "thesis", label: t("رسالة علمية", "Thesis"), line: t("ماجستير أو دكتوراه بنتائج قابلة للتطبيق", "A master's or doctoral thesis with results that can be applied") },
  { id: "patent", label: t("براءة اختراع", "Patent"), line: t("مسجلة أو قيد التسجيل", "Granted or pending") },
  { id: "applied", label: t("بحث تطبيقي", "Applied research"), line: t("مشروع بحثي في جامعة أو مركز أبحاث", "A research project at a university or research centre") },
]

export const RESEARCH_FIELDS: { id: string; label: Txt }[] = [
  { id: "energy", label: t("الطاقة والطاقة المتجددة", "Energy and renewables") },
  { id: "water", label: t("المياه والزراعة", "Water and agriculture") },
  { id: "health", label: t("الصحة والطب", "Health and medicine") },
  { id: "computing", label: t("الحوسبة والذكاء الاصطناعي", "Computing and AI") },
  { id: "materials", label: t("المواد والتصنيع", "Materials and manufacturing") },
  { id: "tourism", label: t("السياحة والتراث", "Tourism and heritage") },
]

export const READINESS: { id: string; label: Txt }[] = [
  { id: "lab", label: t("نتائج مخبرية", "Lab results") },
  { id: "prototype", label: t("نموذج أولي يعمل", "A working prototype") },
  { id: "field", label: t("جُرّب ميدانياً", "Proven in the field") },
]

export const PARTNER_WANTS: { id: string; label: Txt }[] = [
  { id: "sponsor", label: t("رعاية", "Sponsorship") },
  { id: "licence", label: t("ترخيص", "Licence") },
  { id: "trial", label: t("تجربة ميدانية", "Field trial") },
  { id: "partnership", label: t("شراكة", "Partnership") },
]

export type ResearchSubmission = {
  id: string
  kind: string
  title: string
  field: string
  university: string
  researchers: string
  summary: string
  readiness: string
  wants: string[]
  at: number
  status: "review"
}

/* ---------- Partnership requests ---------- */

export type PartnerStatus = "sent" | "review" | "accepted" | "declined"

export const PARTNER_STATUS: Record<PartnerStatus, Txt> = {
  sent: t("أُرسل", "Sent"),
  review: t("قيد المراجعة", "Under review"),
  accepted: t("مقبول", "Accepted"),
  declined: t("معتذر عنه", "Declined"),
}

export type PartnerRequest = {
  id: string
  /** What it's about: a research title, or a way of taking part in the incubator. */
  about: Txt | string
  to: Txt
  kind: Txt
  message?: string
  at: number
  status: PartnerStatus
  reply?: Txt
  /** The shared record the university answers (research requests sent from the incubator site). */
  record?: string
}

const DAY = 86400000

/** Earlier requests a company account opens with. `at` is days before now. */
export const SEEDED_PARTNER_REQUESTS: (Omit<PartnerRequest, "at"> & { daysAgo: number })[] = [
  { id: "pr-nano", about: t("طلاء نانوي يخفض حرارة الألواح الشمسية", "A nano-coating that cools solar panels"), to: t("جامعة الإمام عبدالرحمن", "IAU"), kind: t("ترخيص", "Licence"), daysAgo: 4, status: "review" },
  { id: "pr-cohort", about: t("راعي دفعة", "Cohort sponsor"), to: t("فريق الحاضنة", "Incubator team"), kind: t("رعاية", "Sponsorship"), daysAgo: 21, status: "accepted", reply: t("نلتقي في مقر الحاضنة بالرياض يوم الأحد 14 ديسمبر الساعة 10 صباحاً.", "We'll meet at the incubator in Riyadh on Sunday 14 December at 10am.") },
  { id: "pr-mentor", about: t("مرشد", "Mentor"), to: t("فريق الحاضنة", "Incubator team"), kind: t("إرشاد", "Mentoring"), daysAgo: 40, status: "declined", reply: t("اكتمل المرشدون لهذه الدفعة. نتواصل معك قبل دفعة 2027.", "This cohort's mentors are complete. We'll contact you before the 2027 cohort.") },
]

/** A request moves from "sent" to "under review" a day after it is sent. */
export function partnerStatusOf(r: PartnerRequest, now = Date.now()): PartnerStatus {
  if (r.status === "sent" && now - r.at > DAY) return "review"
  return r.status
}

export function seededPartnerRequests(now = Date.now()): PartnerRequest[] {
  return SEEDED_PARTNER_REQUESTS.map(({ daysAgo, ...r }) => ({ ...r, at: now - daysAgo * DAY }))
}

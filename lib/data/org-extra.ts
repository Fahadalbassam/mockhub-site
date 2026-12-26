import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/* ---------- Company workspace ---------- */

export type MemberRole = "owner" | "admin" | "recruiter"
export const MEMBER_ROLES: Record<MemberRole, Txt> = {
  owner: t("المالك", "Owner"),
  admin: t("مدير", "Admin"),
  recruiter: t("مسؤول توظيف", "Recruiter"),
}

export const MEMBERS: { id: string; name: Txt; email: string; role: MemberRole; pending?: boolean; last: Txt }[] = [
  { id: "mb1", name: t("هند السالم", "Hind Alsalem"), email: "hind@namaa.example.com", role: "owner", last: t("نشطة الآن", "Active now") },
  { id: "mb2", name: t("عمر الخالدي", "Omar Alkhalidi"), email: "omar@namaa.example.com", role: "admin", last: t("قبل ساعتين", "2 hours ago") },
  { id: "mb3", name: t("شهد المطيري", "Shahad Almutairi"), email: "shahad@namaa.example.com", role: "recruiter", last: t("أمس", "Yesterday") },
  { id: "mb4", name: t("بدر العنزي", "Badr Alanazi"), email: "badr@namaa.example.com", role: "recruiter", pending: true, last: t("دعوة لم تُقبل بعد", "Invitation not accepted yet") },
]

export type PlanId = "starter" | "growth" | "enterprise"
export const PLANS: { id: PlanId; name: Txt; monthly: number; yearly: number; line: Txt; features: Txt[] }[] = [
  { id: "starter", name: t("البداية", "Starter"), monthly: 490, yearly: 4900, line: t("لمنشأة توظف مرات قليلة في السنة", "For a company hiring a few times a year"), features: [t("3 وظائف نشطة", "3 active jobs"), t("مسؤول توظيف واحد", "One recruiter"), t("لوحة المتقدمين", "Applicants board")] },
  { id: "growth", name: t("النمو", "Growth"), monthly: 1490, yearly: 14900, line: t("لفرق التوظيف النشطة", "For active hiring teams"), features: [t("15 وظيفة نشطة", "15 active jobs"), t("5 مسؤولي توظيف", "5 recruiters"), t("استكشاف الكفاءات ودعوتهم", "Search and invite talent"), t("حملات الاستقطاب", "Recruitment campaigns")] },
  { id: "enterprise", name: t("المؤسسات", "Enterprise"), monthly: 0, yearly: 0, line: t("للجهات الكبيرة ومعارض التوظيف", "For large organisations and career fairs"), features: [t("وظائف ومسؤولون بلا حد", "Unlimited jobs and recruiters"), t("ستاندات موك هب للمعارض", "MockHub Stands for fairs"), t("مدير حساب", "An account manager")] },
]

export const INVOICES: { id: string; date: Txt; plan: Txt; amount: number; vat: number; state: "paid" | "due" }[] = [
  { id: "INV-2026-0412", date: t("19 ديسمبر 2025", "19 Dec 2025"), plan: t("النمو · سنوي", "Growth · yearly"), amount: 14900, vat: 2235, state: "paid" },
  { id: "INV-2025-0388", date: t("19 ديسمبر 2024", "19 Dec 2024"), plan: t("البداية · سنوي", "Starter · yearly"), amount: 4900, vat: 735, state: "paid" },
  { id: "INV-2024-0201", date: t("19 نوفمبر 2024", "19 Nov 2024"), plan: t("البداية · شهري", "Starter · monthly"), amount: 490, vat: 73.5, state: "paid" },
]

export const CAMPAIGN_INVITEES: { person: string; state: "invited" | "applied" | "declined" }[] = [
  { person: "p1", state: "applied" },
  { person: "p8", state: "invited" },
  { person: "p3", state: "applied" },
  { person: "p5", state: "declined" },
  { person: "p2", state: "invited" },
]

/* ---------- University ---------- */

export type StudentStatus = "student" | "graduate"
export type CoopStatus = "now" | "placed" | "next" | "none" | "done"

export const COOP_STATUS: Record<CoopStatus, Txt> = {
  now: t("يتدرب الآن", "In co-op now"),
  placed: t("تم التسكين", "Placed"),
  next: t("يبدأ الفصل القادم", "Starts next term"),
  none: t("لم يبدأ", "Not started"),
  done: t("أنهى التدريب", "Completed"),
}

export const STUDENTS: { id: string; person: string; department: string; year: number | null; status: StudentStatus; coop: CoopStatus; gpa: string; employer?: string; employedIn?: Txt }[] = [
  { id: "s1", person: "p9", department: "d2", year: 4, status: "student", coop: "now", gpa: "4.21" },
  { id: "s2", person: "p1", department: "d1", year: null, status: "graduate", coop: "done", gpa: "4.48", employer: "namaa", employedIn: t("مطورة واجهات أمامية منذ 2023", "Front-end developer since 2023") },
  { id: "s3", person: "p7", department: "d6", year: null, status: "graduate", coop: "done", gpa: "3.92", employer: "tamkeen", employedIn: t("أخصائية موارد بشرية منذ 2024", "HR specialist since 2024") },
  { id: "s4", person: "p12", department: "d3", year: 4, status: "student", coop: "placed", gpa: "4.05" },
  { id: "s5", person: "p4", department: "d3", year: null, status: "graduate", coop: "done", gpa: "4.12", employer: "ofoq", employedIn: t("مهندس كهربائي منذ 2025", "Electrical engineer since 2025") },
  { id: "s6", person: "p10", department: "d4", year: null, status: "graduate", coop: "done", gpa: "3.74", employer: "rawasi", employedIn: t("مهندس مدني منذ 2022", "Civil engineer since 2022") },
  { id: "s7", person: "p11", department: "d5", year: 3, status: "student", coop: "next", gpa: "3.88" },
  { id: "s8", person: "p2", department: "d1", year: 3, status: "student", coop: "none", gpa: "3.61" },
]

export const UNI_TRAINEES: { id: string; person: string; provider: string; supervisor: Txt; week: number; hours: number; logsWaiting: number; nextVisit?: Txt }[] = [
  { id: "tr1", person: "p9", provider: "namaa", supervisor: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain"), week: 8, hours: 248, logsWaiting: 1, nextVisit: t("الأربعاء 10 ديسمبر، 10:00", "Wed 10 Dec, 10:00") },
  { id: "tr2", person: "p12", provider: "ofoq", supervisor: t("د. نوف القحطاني", "Dr. Nouf Alqahtani"), week: 3, hours: 96, logsWaiting: 2 },
  { id: "tr3", person: "p11", provider: "masar", supervisor: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain"), week: 11, hours: 402, logsWaiting: 0, nextVisit: t("الأحد 14 ديسمبر، 12:00", "Sun 14 Dec, 12:00") },
]

export type PartnershipKind = "sponsor" | "licence" | "trial" | "partnership"
export const PARTNERSHIP_KINDS: Record<PartnershipKind, Txt> = {
  sponsor: t("رعاية", "Sponsorship"),
  licence: t("ترخيص", "Licence"),
  trial: t("تجربة ميدانية", "Field trial"),
  partnership: t("شراكة بحثية", "Research partnership"),
}

export const PARTNERSHIP_REQUESTS: { id: string; campaign: string; from: string; kind: PartnershipKind; note: Txt; state: "sent" | "review" | "accepted" | "declined" }[] = [
  { id: "pr1", campaign: "cp9", from: "ofoq", kind: "licence", note: t("نرغب في ترخيص الطلاء لمحطتين شمسيتين في الظهران", "We'd like to license the coating for two solar plants in Dhahran"), state: "sent" },
  { id: "pr2", campaign: "cp9", from: "waha", kind: "trial", note: t("تجربة على أسطح مبانينا في الخبر لمدة 6 أشهر", "A 6-month trial on our building roofs in Khobar"), state: "review" },
  { id: "pr3", campaign: "cp12", from: "ahsafood", kind: "sponsor", note: t("رعاية تطوير المستشعر لمزارعنا", "Sponsor sensor development for our farms"), state: "accepted" },
]

export const THESIS_DETAILS: Record<string, { trl: number; patent: Txt; views: number; enquiries: number; lead: Txt; summary: Txt }> = {
  cp13: { trl: 7, patent: t("مسجلة · SA-2024-9182", "Registered · SA-2024-9182"), views: 1840, enquiries: 46, lead: t("م. سارة العتيبي", "Eng. Sara Alotaibi"), summary: t("خوارزمية تدمج استشعار رطوبة التربة مع صور الأقمار الصناعية للري الدقيق؛ خفّضت استهلاك المياه 38.4%.", "An algorithm combining soil-moisture sensing with satellite imagery for precise irrigation; it cut water use by 38.4%.") },
  cp9: { trl: 6, patent: t("براءة ممنوحة · SA 2025/1187", "Granted patent · SA 2025/1187"), views: 3300, enquiries: 9, lead: t("د. سلمان الغامدي", "Dr. Salman Alghamdi"), summary: t("طلاء نانوي يخفض حرارة الألواح الشمسية 8 درجات ويرفع كفاءتها 4%.", "A nano-coating that lowers solar panel temperature by 8°C and raises efficiency by 4%.") },
  cp10: { trl: 3, patent: t("لا يوجد", "None"), views: 0, enquiries: 0, lead: t("م. ريم الحسن", "Eng. Reem Alhassan"), summary: t("نموذج تنبؤي للطلب على المياه في واحة الأحساء.", "A forecasting model for water demand in the Al-Ahsa oasis.") },
  cp11: { trl: 2, patent: t("لا يوجد", "None"), views: 0, enquiries: 0, lead: t("أ. عبدالعزيز البقمي", "Abdulaziz Albuqami"), summary: t("نموذج لغوي عربي لفرز السير الذاتية بعدل.", "An Arabic language model for fair CV screening.") },
  cp12: { trl: 7, patent: t("قيد الفحص · SA 2024/0932", "Pending · SA 2024/0932"), views: 2800, enquiries: 14, lead: t("د. منيرة العمير", "Dr. Muneera Alomair"), summary: t("مستشعر رطوبة منخفض التكلفة يرشّد ري النخيل 30%.", "A low-cost moisture sensor that cuts palm irrigation by 30%.") },
}

export const INSTITUTION = {
  accreditation: [
    { body: t("المركز الوطني للتقويم والاعتماد الأكاديمي", "NCAAA"), state: t("اعتماد مؤسسي كامل حتى 2029", "Full institutional accreditation until 2029") },
    { body: t("ABET", "ABET"), state: t("برامج الهندسة وعلوم الحاسب", "Engineering and computing programmes") },
  ],
  offices: [
    { name: t("مكتب الخريجين والتوظيف", "Career and alumni office"), contact: "careers@iau.example.com" },
    { name: t("عمادة القبول والتسجيل", "Admissions and registration"), contact: "admission@iau.example.com" },
    { name: t("وحدة التدريب التعاوني", "Co-op unit"), contact: "coop@iau.example.com" },
  ],
  research: [
    t("طلاء نانوي يقلل حرارة الألواح الشمسية", "Nano-coating that cools solar panels"),
    t("مستشعر رطوبة منخفض التكلفة للنخيل", "Low-cost moisture sensor for palms"),
    t("التنبؤ بالطلب على المياه في الأحساء", "Forecasting water demand in Al-Ahsa"),
  ],
}

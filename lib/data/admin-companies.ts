import { t, CITIES } from "./core"
import { COMPANIES } from "./orgs"
import { MEMBERS, MEMBER_ROLES, type MemberRole } from "./org-extra"
import type { Txt } from "@/lib/i18n"

/* What the admin sees about each company workspace (docs/PLATFORM-LOGIC.md). */

export type CompanyStatus = "verified" | "pending" | "info_requested" | "suspended"

export type TeamMember = { name: Txt; email: string; role: MemberRole; pending?: boolean }

export type AdminCompany = {
  id: string
  name: Txt
  cr: string
  city: Txt
  status: CompanyStatus
  owner: { name: Txt; email: string }
  members: number
  /** Owner first, then admins and recruiters. */
  team: TeamMember[]
  /** Set for workspaces that arrived as live verification requests. */
  live?: boolean
  plan: Txt
  billing: Txt
  jobs: { active: number; review: number; closed: number }
  applicants: number
  hires: number
  reports: { text: Txt; days: number }[]
  documents: { name: string; state: Txt }[]
  history: { text: Txt; date: Txt }[]
}

const EXTRA: Record<string, Omit<AdminCompany, "id" | "name" | "status" | "city" | "team">> = {
  namaa: { cr: "1010456721", owner: { name: t("هند السالم", "Hind Alsalem"), email: "hind@namaa.example.com" }, members: 4, plan: t("النمو · سنوي", "Growth · yearly"), billing: t("مدفوع · يتجدد بعد 12 يوماً", "Paid · renews in 12 days"), jobs: { active: 3, review: 1, closed: 3 }, applicants: 486, hires: 14, reports: [], documents: [{ name: "cr-1010456721.pdf", state: t("مطابق", "Matches") }, { name: "national-address.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("2 مارس 2025", "2 Mar 2025") }, { text: t("رُفع السجل التجاري", "CR uploaded"), date: t("28 فبراير 2025", "28 Feb 2025") }] },
  waha: { cr: "2051123987", owner: { name: t("عادل الشهري", "Adel Alshehri"), email: "talent@alwaha.example.com" }, members: 6, plan: t("المؤسسات · سنوي", "Enterprise · yearly"), billing: t("مدفوع", "Paid"), jobs: { active: 5, review: 0, closed: 12 }, applicants: 912, hires: 31, reports: [], documents: [{ name: "cr-2051123987.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("14 يناير 2025", "14 Jan 2025") }] },
  rawasi: { cr: "2050098812", owner: { name: t("يوسف الغامدي", "Yousef Alghamdi"), email: "hr@rawasi.example.com" }, members: 2, plan: t("البداية · شهري", "Starter · monthly"), billing: t("مدفوع", "Paid"), jobs: { active: 1, review: 0, closed: 4 }, applicants: 140, hires: 5, reports: [], documents: [{ name: "cr-2050098812.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("3 يونيو 2025", "3 Jun 2025") }] },
  khebra: { cr: "1010987634", owner: { name: t("ماجد العنزي", "Majed Alanazi"), email: "majed@khebra.example.com" }, members: 3, plan: t("النمو · شهري", "Growth · monthly"), billing: t("مدفوع", "Paid"), jobs: { active: 1, review: 0, closed: 6 }, applicants: 301, hires: 9, reports: [{ text: t("إعلان قديم ما زال ظاهراً", "An old post is still showing"), days: 6 }], documents: [{ name: "cr-1010987634.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("19 أغسطس 2024", "19 Aug 2024") }] },
  ahsafood: { cr: "2250012345", owner: { name: t("سلمان الملحم", "Salman Almulhim"), email: "jobs@ahsafoods.example.com" }, members: 2, plan: t("البداية · سنوي", "Starter · yearly"), billing: t("مدفوع", "Paid"), jobs: { active: 1, review: 0, closed: 2 }, applicants: 96, hires: 3, reports: [], documents: [{ name: "cr-2250012345.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("8 أبريل 2025", "8 Apr 2025") }] },
  sahab: { cr: "4030512288", owner: { name: t("رنا باعشن", "Rana Baeshen"), email: "hr@sahab.example.com" }, members: 1, plan: t("تجربة المنصة", "Platform trial"), billing: t("لم يُدفع بعد", "Not paid yet"), jobs: { active: 0, review: 1, closed: 0 }, applicants: 0, hires: 0, reports: [], documents: [{ name: "cr-4030512288.pdf", state: t("بانتظار المطابقة", "Awaiting match") }], history: [{ text: t("طلب التوثيق", "Verification requested"), date: t("أمس", "Yesterday") }] },
  masar: { cr: "2050044410", owner: { name: t("فهد الدوسري", "Fahd Aldossary"), email: "careers@masar.example.com" }, members: 8, plan: t("المؤسسات · سنوي", "Enterprise · yearly"), billing: t("مدفوع", "Paid"), jobs: { active: 2, review: 0, closed: 18 }, applicants: 1204, hires: 44, reports: [], documents: [{ name: "cr-2050044410.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("20 نوفمبر 2024", "20 Nov 2024") }] },
  ofoq: { cr: "2052207761", owner: { name: t("ليلى العتيبي", "Layla Alotaibi"), email: "talent@ofoq.example.com" }, members: 5, plan: t("المؤسسات · سنوي", "Enterprise · yearly"), billing: t("مدفوع", "Paid"), jobs: { active: 2, review: 0, closed: 9 }, applicants: 655, hires: 46, reports: [], documents: [{ name: "cr-2052207761.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("5 فبراير 2025", "5 Feb 2025") }] },
  tamkeen: { cr: "1010773320", owner: { name: t("نوف السبيعي", "Nouf Alsubaie"), email: "hello@tamkeenhr.example.com" }, members: 2, plan: t("النمو · شهري", "Growth · monthly"), billing: t("متأخر 5 أيام", "5 days overdue"), jobs: { active: 1, review: 0, closed: 3 }, applicants: 233, hires: 6, reports: [{ text: t("تكرار الإعلان نفسه في ثلاث مدن", "The same post repeated in three cities"), days: 2 }, { text: t("نطاق راتب غير واقعي", "Unrealistic salary range"), days: 9 }], documents: [{ name: "cr-1010773320.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("1 يوليو 2025", "1 Jul 2025") }] },
  ruaya: { cr: "2051190034", owner: { name: t("د. خالد الحربي", "Dr. Khalid Alharbi"), email: "hr@ruaya.example.com" }, members: 3, plan: t("النمو · سنوي", "Growth · yearly"), billing: t("مدفوع", "Paid"), jobs: { active: 1, review: 0, closed: 5 }, applicants: 188, hires: 19, reports: [], documents: [{ name: "cr-2051190034.pdf", state: t("مطابق", "Matches") }], history: [{ text: t("تم التوثيق", "Verified"), date: t("12 سبتمبر 2025", "12 Sep 2025") }] },
}

/** Two more workspaces waiting in the queue, plus one suspended, so every tab has rows. */
const QUEUE: AdminCompany[] = [
  { id: "qimma", name: t("قمة للمقاولات", "Qimma Contracting"), city: CITIES.dammam, team: [], status: "pending", cr: "2050118734", owner: { name: t("بندر القحطاني", "Bandar Alqahtani"), email: "talent@qimma.example.com" }, members: 1, plan: t("تجربة المنصة", "Platform trial"), billing: t("لم يُدفع بعد", "Not paid yet"), jobs: { active: 0, review: 2, closed: 0 }, applicants: 0, hires: 0, reports: [], documents: [{ name: "cr-2050118734.pdf", state: t("بانتظار المطابقة", "Awaiting match") }], history: [{ text: t("طلب التوثيق", "Verification requested"), date: t("قبل 3 أيام", "3 days ago") }] },
  { id: "nakheel", name: t("نخيل للتجارة", "Nakheel Trading"), city: CITIES.ahsa, team: [], status: "suspended", cr: "2250099120", owner: { name: t("محمد البوعينين", "Mohammed Albuainain"), email: "info@nakheel-trading.example.com" }, members: 1, plan: t("البداية · شهري", "Starter · monthly"), billing: t("موقوف", "On hold"), jobs: { active: 0, review: 0, closed: 4 }, applicants: 61, hires: 0, reports: [{ text: t("طلب رسوم من المتقدمين", "Asked applicants for fees"), days: 21 }], documents: [{ name: "cr-2250099120.pdf", state: t("منتهي", "Expired") }], history: [{ text: t("أُوقفت المساحة بعد بلاغين", "Workspace suspended after two reports"), date: t("16 نوفمبر 2026", "16 Nov 2026") }] },
]

const m = (ar: string, en: string, email: string, role: MemberRole, pending?: boolean): TeamMember => ({ name: t(ar, en), email, role, ...(pending ? { pending } : {}) })

/** Everyone besides the owner, per workspace (namaa's team is the one its company portal shows). */
const TEAMS: Record<string, TeamMember[]> = {
  namaa: MEMBERS.filter((x) => x.role !== "owner").map((x) => ({ name: x.name, email: x.email, role: x.role, ...(x.pending ? { pending: true } : {}) })),
  waha: [m("ريان الدوسري", "Rayan Aldossary", "rayan@alwaha.example.com", "admin"), m("أمل القرني", "Amal Alqarni", "amal@alwaha.example.com", "recruiter"), m("سعود الخالدي", "Saud Alkhalidi", "saud@alwaha.example.com", "recruiter"), m("منى الحمدان", "Mona Alhamdan", "mona@alwaha.example.com", "recruiter"), m("ناصر البقمي", "Nasser Albuqami", "nasser@alwaha.example.com", "recruiter", true)],
  rawasi: [m("دانة الزهراني", "Dana Alzahrani", "dana@rawasi.example.com", "recruiter")],
  khebra: [m("أروى الشهري", "Arwa Alshehri", "arwa@khebra.example.com", "admin"), m("تركي المطيري", "Turki Almutairi", "turki@khebra.example.com", "recruiter")],
  ahsafood: [m("زينب الحسن", "Zainab Alhassan", "zainab@ahsafoods.example.com", "recruiter")],
  sahab: [],
  masar: [m("عبدالعزيز الهاجري", "Abdulaziz Alhajri", "aziz@masar.example.com", "admin"), m("غادة العمري", "Ghada Alamri", "ghada@masar.example.com", "admin"), m("حسن الجشي", "Hassan Aljishi", "hassan@masar.example.com", "recruiter"), m("لينا القحطاني", "Lina Alqahtani", "lina@masar.example.com", "recruiter"), m("مشاري السهلي", "Mishari Alsahli", "mishari@masar.example.com", "recruiter"), m("ريما الفرج", "Rima Alfaraj", "rima@masar.example.com", "recruiter"), m("وليد الشمري", "Waleed Alshammari", "waleed@masar.example.com", "recruiter", true)],
  ofoq: [m("سامي الغامدي", "Sami Alghamdi", "sami@ofoq.example.com", "admin"), m("هيا البلوي", "Haya Albalawi", "haya@ofoq.example.com", "recruiter"), m("نايف العتيبي", "Naif Alotaibi", "naif@ofoq.example.com", "recruiter"), m("جواهر الشمراني", "Jawaher Alshamrani", "jawaher@ofoq.example.com", "recruiter")],
  tamkeen: [m("عبير الرشيدي", "Abeer Alrashidi", "abeer@tamkeenhr.example.com", "recruiter")],
  ruaya: [m("مها الحربي", "Maha Alharbi", "maha@ruaya.example.com", "admin"), m("إبراهيم الصالح", "Ibrahim Alsaleh", "ibrahim@ruaya.example.com", "recruiter")],
}

const withTeam = (c: AdminCompany): AdminCompany => {
  const team = [{ ...c.owner, role: "owner" as const }, ...(TEAMS[c.id] ?? [])]
  return { ...c, team, members: team.length }
}

export const ADMIN_COMPANIES: AdminCompany[] = [
  ...COMPANIES.map((c) => ({ id: c.id, name: c.name, city: CITIES[c.city], status: (c.verified ? "verified" : "pending") as CompanyStatus, team: [], ...EXTRA[c.id] })),
  ...QUEUE,
].map(withTeam)

export { MEMBER_ROLES }

export const COMPANY_STATUS: Record<CompanyStatus, Txt> = {
  verified: t("موثقة", "Verified"),
  pending: t("بانتظار التوثيق", "Pending"),
  info_requested: t("طُلبت معلومات", "Info requested"),
  suspended: t("موقوفة", "Suspended"),
}

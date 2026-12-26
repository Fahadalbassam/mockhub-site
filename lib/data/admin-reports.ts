import { t } from "./core"
import { ADMIN_COMPANIES } from "./admin-companies"
import type { Txt } from "@/lib/i18n"

/* User reports the moderation page shows: against jobs, posts, profiles and companies. */

export type ReportTarget = "job" | "post" | "profile" | "company"

export type UserReport = {
  id: string
  target: ReportTarget
  /** What was reported: job id, post id, person id or company id. */
  ref: string
  about: Txt
  reason: Txt
  /** The reporter. Private: shown only in the audit-logged details. */
  by: { name: Txt; email: string }
  days: number
}

export const REPORT_TARGETS: Record<ReportTarget, Txt> = {
  job: t("وظيفة", "Job"),
  post: t("منشور", "Post"),
  profile: t("ملف شخصي", "Profile"),
  company: t("منشأة", "Company"),
}

const REPORTERS = [
  { name: t("عبدالرحمن الجبر", "Abdulrahman Aljabr"), email: "a.aljabr@example.com" },
  { name: t("أسماء الحربي", "Asma Alharbi"), email: "asma.h@example.com" },
  { name: t("ماجد الشهري", "Majed Alshehri"), email: "majed.shehri@example.com" },
  { name: t("نجلاء العنزي", "Najla Alanazi"), email: "najla.alanazi@example.com" },
]

const OTHER: UserReport[] = [
  { id: "r-j105", target: "job", ref: "j105", about: t("أخصائي موارد بشرية · تمكين للموارد البشرية", "HR specialist · Tamkeen HR"), reason: t("الإعلان نفسه منشور في ثلاث مدن", "The same post is listed in three cities"), by: REPORTERS[0], days: 2 },
  { id: "r-j109", target: "job", ref: "j109", about: t("أخصائي تسويق رقمي · دار الأحساء للأغذية", "Digital marketing specialist · Dar Al-Ahsa Foods"), reason: t("الراتب في الإعلان يختلف عما قيل في المقابلة", "The salary in the post differs from what was said at interview"), by: REPORTERS[1], days: 4 },
  { id: "r-post-1", target: "post", ref: "p-salaries-2026", about: t("رواتب التقنية في المنطقة الشرقية 2026", "Tech salaries in the Eastern Province, 2026"), reason: t("أرقام بلا مصدر واضح", "Figures without a clear source"), by: REPORTERS[2], days: 5 },
  { id: "r-p8", target: "profile", ref: "p8", about: t("خالد الزهراني", "Khalid Alzahrani"), reason: t("صورة الملف لا تخص صاحبه", "The profile photo isn't of its owner"), by: REPORTERS[3], days: 1 },
]

/** Reports against companies come from the companies' own files, so the two pages agree. */
export const USER_REPORTS: UserReport[] = [
  ...ADMIN_COMPANIES.flatMap((c) =>
    c.reports.map((r, i) => ({ id: `r-${c.id}-${i + 1}`, target: "company" as const, ref: c.id, about: c.name, reason: r.text, by: REPORTERS[(i + c.id.length) % REPORTERS.length], days: r.days })),
  ),
  ...OTHER,
].sort((a, b) => a.days - b.days)

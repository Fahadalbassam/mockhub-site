import { t } from "./core"
import { JOBS, type Job } from "./jobs"
import type { Txt } from "@/lib/i18n"

/* ---------- Who viewed my profile ---------- */

/**
 * People who opened the signed-in person's profile. `company` is a company id;
 * `org` names anyone else (a university office, a team). Companies that browse
 * privately show only their sector.
 */
export type ProfileView = { id: string; company?: string; org?: Txt; viewer: Txt; via: Txt; days: number; private?: boolean }

export const PROFILE_VIEWS: ProfileView[] = [
  { id: "pv1", company: "namaa", viewer: t("هند السالم · مسؤولة التوظيف", "Hind Alsalem · Recruiter"), via: t("من طلبك على مطور واجهات أمامية", "From your Front-end developer application"), days: 0 },
  { id: "pv2", company: "khebra", viewer: t("ماجد العنزي · مدير الموارد البشرية", "Majed Alanazi · HR manager"), via: t("من حملة «محللو البيانات»", "From the \"Data analysts\" campaign"), days: 1 },
  { id: "pv3", company: "waha", viewer: t("فريق الاستقطاب", "Talent acquisition team"), via: t("من البحث في الكفاءات", "From a talent search"), days: 2 },
  { id: "pv4", company: "ruaya", viewer: t("مسؤول توظيف", "A recruiter"), via: t("من حملتك «متاح لفرص العمل»", "From your \"Open to work\" campaign"), days: 3 },
  { id: "pv5", org: t("فريق رَوْح للتطبيقات", "Rawh Apps team"), viewer: t("خالد الزهراني · قائد مشروع", "Khalid Alzahrani · Project lead"), via: t("من صفحة الفريق", "From the team page"), days: 4 },
  { id: "pv6", viewer: t("منشأة موثقة في قطاع التقنية", "A verified company in technology"), via: t("تصفح خاص", "Browsing privately"), days: 5, private: true },
  { id: "pv7", company: "sahab", viewer: t("مسؤولة توظيف", "A recruiter"), via: t("من طلبك على مطور تطبيقات جوال", "From your Mobile app developer application"), days: 5 },
  { id: "pv8", org: t("مكتب الخريجين والتوظيف، جامعة الإمام عبدالرحمن", "Career and alumni office, IAU"), viewer: t("أ. منيرة الخالدي", "Muneera Alkhalidi"), via: t("من دليل الخريجين", "From the graduate directory"), days: 9 },
  { id: "pv9", company: "masar", viewer: t("فريق الاستقطاب", "Talent acquisition team"), via: t("من البحث في الكفاءات", "From a talent search"), days: 12 },
  { id: "pv10", company: "ofoq", viewer: t("مسؤول توظيف", "A recruiter"), via: t("من ستاند موك هب في معرض الشرقية للتوظيف", "From the MockHub Stand at the Eastern Province career fair"), days: 18 },
]

/** This week's total, including people not listed one by one (they only show in totals). */
export const PROFILE_VIEWS_WEEK = 37

/* ---------- The student's university ---------- */

/**
 * Openings a university's career office shared with its students, newest first.
 * Universities without their own list get the co-op and entry openings near them.
 */
const SHARED_BY_UNIVERSITY: Record<string, { job: string; days: number; note?: Txt }[]> = {
  iau: [
    { job: "j111", days: 1, note: t("مقاعد مخصصة لطلاب الجامعة في الخبر", "Seats set aside for IAU students in Khobar") },
    { job: "j112", days: 2 },
    { job: "j102", days: 4, note: t("لخريجي نظم المعلومات والإحصاء", "For Information Systems and Statistics graduates") },
  ],
  kfupm: [{ job: "j112", days: 1 }, { job: "j111", days: 3 }],
  kfu: [{ job: "j112", days: 2 }, { job: "j109", days: 6 }],
}

export function universityOpenings(uni: string | undefined): { job: Job; days: number; note?: Txt }[] {
  const list = (uni && SHARED_BY_UNIVERSITY[uni]) || JOBS.filter((j) => j.type === "coop").map((j) => ({ job: j.id, days: j.days }))
  return list.map((x) => ({ ...x, job: JOBS.find((j) => j.id === x.job)! })).filter((x) => x.job && x.job.status === "active")
}

/* ---------- Finished training (certificate ready) ---------- */

export const PAST_TRAINING = {
  id: "st2026",
  title: t("التدريب الصيفي", "Summer training"),
  provider: "ofoq",
  period: t("8 يونيو – 13 أغسطس 2026", "8 Jun – 13 Aug 2026"),
  hours: 280,
  required: 280,
  evaluation: t("ممتاز · 4.7 من 5", "Excellent · 4.7 of 5"),
  supervisor: t("م. ريان الشهري، أفق للطاقة", "Eng. Rayan Alshehri, Ofoq Energy"),
  certificate: "IAU-ST-2026-04812",
  issued: t("3 سبتمبر 2026", "3 Sep 2026"),
}

/* ---------- Credential verification (graduates and students) ---------- */

export type CredentialKind = "degree" | "enrolment" | "transcript"
export const CREDENTIAL_KINDS: Record<CredentialKind, { label: Txt; line: Txt }> = {
  degree: { label: t("شهادة التخرج", "Degree certificate"), line: t("للخريجين: تؤكد الجامعة المؤهل وسنة التخرج", "For graduates: the university confirms the degree and year") },
  enrolment: { label: t("إفادة قيد", "Enrolment letter"), line: t("للطلاب: تؤكد الجامعة أنك مقيد هذا الفصل", "For students: the university confirms you're enrolled this term") },
  transcript: { label: t("السجل الأكاديمي", "Academic transcript"), line: t("المعدل والمقررات، يراه من تشاركه معه فقط", "GPA and courses, seen only by whoever you share it with") },
}

export type CredentialState = "review" | "approved" | "rejected"
export type CredentialRequest = {
  id: string
  email: string
  name: string
  university: string
  kind: CredentialKind
  degree: string
  year: number
  /** Who will see the verified mark. */
  share: "profile" | "companies"
  at: number
  state: CredentialState
  reason?: Txt
  decidedAt?: number
}

/** An earlier request the university turned down, so the history reads true. */
export const EARLIER_CREDENTIAL: Omit<CredentialRequest, "email" | "name" | "university" | "at"> & { date: Txt } = {
  id: "cr0",
  kind: "degree",
  degree: "بكالوريوس علوم الحاسب",
  year: 2022,
  share: "profile",
  state: "rejected",
  reason: t("سنة التخرج لا تطابق سجلات الجامعة (2023). صحّحها وأرسل الطلب مجدداً.", "The graduation year doesn't match university records (2023). Correct it and send the request again."),
  date: t("18 نوفمبر 2026", "18 Nov 2026"),
}

/** How long the university office takes in the prototype before its answer shows. */
export const CREDENTIAL_REVIEW_MS = 12_000

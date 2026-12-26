import { t } from "./core"
import { APPLICATIONS, type Application } from "./activity"

/*
 * Example accounts: a few job seekers whose workspaces come with a history, so every
 * stage of applying and of co-op can be seen. Any other email starts with an empty history and
 * goes through applying (and co-op) for real. Sign in with one of these emails to see its history.
 */

export type ExampleAccount = {
  email: string
  role: "individual" | "student"
  name: { ar: string; en: string }
  /** What this account shows: one line, for the handoff notes. */
  shows: string
  applications: Application[]
  /** A co-op placement in progress (weekly logs, visits, hours). */
  coop?: boolean
}

export const EXAMPLE_ACCOUNTS: ExampleAccount[] = [
  {
    email: "noura.alotaibi@example.com",
    role: "individual",
    name: t("نورة العتيبي", "Noura Alotaibi"),
    shows: "Mid search: an interview, one under review, one just sent, one not selected with the reason, a draft",
    applications: APPLICATIONS,
  },
  {
    email: "abdullah.alharbi@iau.example.com",
    role: "student",
    name: t("عبدالله الحربي", "Abdullah Alharbi"),
    shows: "A student in co-op (week 8 of 28, logs approved, returned and due) who also applied for a graduate role",
    coop: true,
    applications: [
      {
        id: "b1", job: "j108", stage: "shortlisted", days: 2,
        history: [
          { stage: "submitted", date: t("20 نوفمبر", "20 Nov") },
          { stage: "review", date: t("25 نوفمبر", "25 Nov") },
          { stage: "shortlisted", date: t("6 ديسمبر", "6 Dec"), note: t("تطابق مهاراتك في أنظمة الطاقة الشمسية ما تطلبه الشركة", "Your solar systems skills match what the company asks for") },
        ],
      },
    ],
  },
  {
    email: "lama.alqahtani@example.com",
    role: "individual",
    name: t("لمى القحطاني", "Lama Alqahtani"),
    shows: "Near the end: hired for one job, an interview booked for another, one withdrawn",
    applications: [
      {
        id: "c1", job: "j110", stage: "hired", days: 1,
        history: [
          { stage: "submitted", date: t("3 نوفمبر", "3 Nov") },
          { stage: "review", date: t("6 نوفمبر", "6 Nov") },
          { stage: "shortlisted", date: t("12 نوفمبر", "12 Nov") },
          { stage: "interview", date: t("20 نوفمبر", "20 Nov"), note: t("مقابلة في مقر الشركة بالخبر", "Interview at the company's Khobar office") },
          { stage: "hired", date: t("7 ديسمبر", "7 Dec"), note: t("عرض وظيفي: يبدأ العمل 4 يناير 2027", "Job offer: starts 4 Jan 2027") },
        ],
      },
      {
        id: "c2", job: "j105", stage: "interview", days: 3,
        history: [
          { stage: "submitted", date: t("18 نوفمبر", "18 Nov") },
          { stage: "review", date: t("22 نوفمبر", "22 Nov") },
          { stage: "interview", date: t("5 ديسمبر", "5 Dec"), note: t("مقابلة مرئية الأحد 14 ديسمبر، 10:00 صباحاً", "Video interview Sun 14 Dec, 10:00") },
        ],
      },
      { id: "c3", job: "j114", stage: "withdrawn", days: 9, history: [{ stage: "submitted", date: t("21 نوفمبر", "21 Nov") }, { stage: "withdrawn", date: t("29 نوفمبر", "29 Nov") }] },
    ],
  },
]

/**
 * For now every account shows the lived-in look: any email that signs in gets the
 * first example's history (and a co-op file if it's a student). The three example accounts keep their
 * own. Set to false to have new accounts start empty (their first-time screens are built and ready).
 */
export const EXAMPLE_HISTORY_FOR_EVERYONE = true

const EVERYONE: ExampleAccount = { ...EXAMPLE_ACCOUNTS[0], coop: true }

export function exampleFor(email: string | undefined | null) {
  if (!email) return undefined
  const e = email.trim().toLowerCase()
  return EXAMPLE_ACCOUNTS.find((a) => a.email === e) ?? (EXAMPLE_HISTORY_FOR_EVERYONE ? EVERYONE : undefined)
}

/** Every example application (for static pages). */
export const ALL_EXAMPLE_APPLICATIONS: Application[] = EXAMPLE_ACCOUNTS.flatMap((a) => a.applications)

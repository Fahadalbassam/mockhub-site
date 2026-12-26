import Link from "next/link"
import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx, type Lang, type Txt } from "@/lib/i18n"
import { AdminHeader, DecisionBadge, DecisionButtons, formatTime, loadAdmin } from "@/components/admin/parts"
import { RecordSheet } from "@/components/admin/record-sheet"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { jobRows, type JobStatus } from "@/lib/server/admin-queues"
import { REPORT_TARGETS, USER_REPORTS } from "@/lib/data/admin-reports"
import { cn } from "@/lib/utils"
import { ResearchModeration } from "@/components/admin/research-moderation"
import { listRecords } from "@/lib/server/records"
import { RESEARCH, RESEARCH_TYPES } from "@/lib/data/education"
import { universityById } from "@/lib/data"

export const metadata = { title: "الوظائف والمحتوى" }

type Status = JobStatus
const STATUS: Record<Status, { label: Txt; tone: Tone }> = {
  review: { label: { ar: "بانتظار المراجعة", en: "Awaiting review" }, tone: "outline" },
  active: { label: { ar: "منشورة", en: "Live" }, tone: "sand" },
  draft: { label: { ar: "مسودة", en: "Draft" }, tone: "outline" },
  closed: { label: { ar: "مغلقة", en: "Closed" }, tone: "neutral" },
  expired: { label: { ar: "منتهية", en: "Expired" }, tone: "neutral" },
  archived: { label: { ar: "مؤرشفة", en: "Archived" }, tone: "neutral" },
  returned: { label: { ar: "أُعيدت للتعديل", en: "Sent back" }, tone: "danger" },
  removed: { label: { ar: "أُزيلت", en: "Taken down" }, tone: "danger" },
}
const FILTERS: Status[] = ["review", "active", "returned", "removed", "draft", "closed", "expired", "archived"]

function actions(status: Status): { value: string; label: Txt; primary?: boolean }[] {
  if (status === "review") return [{ value: "approved", label: { ar: "نشر", en: "Publish" }, primary: true }, { value: "rejected", label: { ar: "إعادة للتعديل", en: "Send back" } }]
  if (status === "active") return [{ value: "removed", label: { ar: "إزالة", en: "Take down" } }]
  if (status === "removed" || status === "returned") return [{ value: "approved", label: { ar: "إعادة النشر", en: "Republish" } }]
  return []
}

function days(lang: Lang, n: number) {
  if (n === 0) return tx(lang, { ar: "اليوم", en: "Today" })
  return lang === "ar" ? `قبل ${n} يوم` : `${n} day(s) ago`
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined} className={cn("flex h-10 shrink-0 items-center rounded-full border px-3.5 text-sm", on ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>
      {children}
    </Link>
  )
}

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin/moderation">) {
  const lang = await langOf(params)
  if (!(await guardSection("moderation"))) return <NotForRole lang={lang} />
  const sp = await searchParams
  const want = typeof sp.status === "string" && (FILTERS as string[]).includes(sp.status) ? (sp.status as Status) : "all"
  const company = typeof sp.company === "string" ? sp.company : "all"
  const { decisions, events } = await loadAdmin()
  // Research on the incubator site: approved seed research and what universities published, with any take-downs.
  const records = await listRecords("research")
  const over = new Map(records.map((r) => [r.id, r]))
  const research = [
    ...records.filter((r) => !RESEARCH.some((x) => x.id === r.id) && r.title).map((r) => ({ id: r.id, title: { ar: String(r.title), en: String(r.title) }, university: universityById(String(r.university ?? "iau"))?.name ?? { ar: "", en: "" }, type: RESEARCH_TYPES[(r.type as keyof typeof RESEARCH_TYPES) ?? "project"] ?? RESEARCH_TYPES.project, published: !!r.published, reason: r.reason ? String(r.reason) : undefined })),
    ...RESEARCH.filter((r) => r.approved || over.has(r.id)).map((r) => ({ id: r.id, title: r.title, university: universityById(r.university)?.name ?? { ar: "", en: "" }, type: RESEARCH_TYPES[r.type], published: over.has(r.id) ? !!over.get(r.id)!.published : r.approved, reason: over.get(r.id)?.reason ? String(over.get(r.id)!.reason) : undefined })),
  ]
  const jobs = jobRows(events, decisions)
  const companies = [...new Map(jobs.filter((j) => j.company).map((j) => [j.company!, j.companyName])).entries()]
  const shown = jobs.filter((j) => (want === "all" || j.status === want) && (company === "all" || j.company === company))
  const href = (s: string, c: string) => {
    const q = new URLSearchParams()
    if (s !== "all") q.set("status", s)
    if (c !== "all") q.set("company", c)
    const qs = q.toString()
    return qs ? `/moderation?${qs}` : "/moderation"
  }
  const count = (s: Status) => jobs.filter((j) => j.status === s && (company === "all" || j.company === company)).length
  const openReports = USER_REPORTS.filter((r) => !decisions[`report:${r.id}`]).length

  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "الوظائف والمحتوى", en: "Jobs and content" }} line={{ ar: "كل إعلانات الوظائف بحالاتها، وبلاغات المستخدمين. كل قرار يُسجّل في سجل التدقيق.", en: "Every job post in every state, and user reports. Every decision goes to the audit log." }} />

      <section aria-labelledby="jobs-h" className="flex flex-col gap-3">
        <h2 id="jobs-h" className="text-lg font-semibold">{tx(lang, { ar: "الوظائف", en: "Jobs" })} <span className="font-normal text-muted-foreground">{shown.length}</span></h2>
        <nav aria-label={tx(lang, { ar: "الحالة", en: "Status" })} className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          <Chip href={href("all", company)} on={want === "all"}>{tx(lang, { ar: "كل الحالات", en: "All states" })}</Chip>
          {FILTERS.filter((s) => count(s) > 0 || s === want).map((s) => (
            <Chip key={s} href={href(s, company)} on={want === s}>{tx(lang, STATUS[s].label)} · {count(s)}</Chip>
          ))}
        </nav>
        <nav aria-label={tx(lang, { ar: "المنشأة", en: "Company" })} className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          <Chip href={href(want, "all")} on={company === "all"}>{tx(lang, { ar: "كل المنشآت", en: "All companies" })}</Chip>
          {companies.map(([id, n]) => <Chip key={id} href={href(want, id)} on={company === id}>{tx(lang, n)}</Chip>)}
        </nav>
        {shown.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tx(lang, { ar: "لا وظائف بهذه الحالة.", en: "No jobs in this state." })}</p>
        ) : (
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {shown.map((j) => (
              <li key={j.key} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center">
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-medium">{tx(lang, j.title)} <StateBadge tone={STATUS[j.status].tone}>{tx(lang, STATUS[j.status].label)}</StateBadge></span>
                  <span className="text-sm text-muted-foreground">
                    {tx(lang, j.companyName)} · {tx(lang, j.city)} · {lang === "ar" ? `${j.applicants} متقدماً` : `${j.applicants} applicants`} · {j.at ? formatTime(lang, j.at) : days(lang, j.days ?? 0)}
                  </span>
                </span>
                {actions(j.status).length > 0 && <DecisionButtons lang={lang} k={j.key} options={actions(j.status)} />}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="reports-h" className="mt-10 flex flex-col gap-3">
        <h2 id="reports-h" className="text-lg font-semibold">{tx(lang, { ar: "بلاغات المستخدمين", en: "User reports" })} <span className="font-normal text-muted-foreground">{lang === "ar" ? `${openReports} مفتوحة` : `${openReports} open`}</span></h2>
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {USER_REPORTS.map((r) => {
            const k = `report:${r.id}`
            return (
              <li key={r.id} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center">
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-medium">
                    {tx(lang, r.reason)} <DecisionBadge lang={lang} value={decisions[k]} />
                  </span>
                  <span className="text-sm text-muted-foreground">{tx(lang, REPORT_TARGETS[r.target])}: {tx(lang, r.about)} · {days(lang, r.days)}</span>
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {!decisions[k] && (
                    <DecisionButtons lang={lang} k={k} options={[{ value: "handled", label: { ar: "اتُّخذ إجراء", en: "Action taken" }, primary: true }, { value: "dismissed", label: { ar: "رفض البلاغ", en: "Dismiss" } }]} />
                  )}
                  <RecordSheet
                    target={k}
                    title={r.reason}
                    description={REPORT_TARGETS[r.target]}
                    rows={[
                      { k: { ar: "عن", en: "About" }, v: r.about },
                      { k: { ar: "السبب", en: "Reason" }, v: r.reason },
                      { k: { ar: "المُبلِّغ", en: "Reported by" }, v: r.by.name },
                      { k: { ar: "بريد المُبلِّغ", en: "Reporter's email" }, v: r.by.email, ltr: true },
                      { k: { ar: "وصل", en: "Arrived" }, v: { ar: days("ar", r.days), en: days("en", r.days) } },
                    ]}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </section>
      <div className="mt-10"><ResearchModeration items={research} /></div>
    </>
  )
}

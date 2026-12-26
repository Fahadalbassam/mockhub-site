import "server-only"
import type { StoredEvent } from "@/lib/server/events"
import { loadSupportThreads } from "@/lib/server/admin-store"
import { INVESTORS, REQUESTS, VERIFICATION_QUEUE, type InvestorStage, type QueueItem } from "@/lib/admin-data"
import { CITIES, COMPANIES, COMPANY_JOBS, DEPARTMENTS, JOBS, SECTORS, universityById, type CityId, type SectorId } from "@/lib/data"
import { USER_REPORTS } from "@/lib/data/admin-reports"
import { MESSAGE_REPORTS } from "@/lib/data/admin-message-reports"
import { canSee, type AdminSection, type StaffRole } from "@/lib/data/admin-roles"
import type { Txt } from "@/lib/i18n"

/*
 * The queues behind the pages that wait on staff. The pages render these rows
 * and the sidebar and overview count them, so the numbers always agree.
 */

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined)
const same = (s: string): Txt => ({ ar: s, en: s })

/* ---------- Verification ---------- */

export type VerificationRow = QueueItem & { at?: number }
const KEY = /^(workspace|faculty):[\w.@+-]{1,120}$/

/** The decision key a request is decided under: the same key the public site reads. */
function verificationKey(e: StoredEvent): string | undefined {
  const d = e.data
  const given = str(d.key)?.toLowerCase()
  if (given && KEY.test(given) && !given.endsWith(":new") && !given.endsWith(":")) return given
  const kind = str(d.kind)
  if (kind === "faculty" && str(d.email)) return `faculty:${str(d.email)!.toLowerCase()}`
  const id = str(d.id) ?? (kind === "university" ? str(d.university) : undefined)
  return id ? `workspace:${id.toLowerCase()}` : undefined
}

/** New requests from the public site first (one per workspace), then the ones already waiting. */
export function verificationRows(events: StoredEvent[]): VerificationRow[] {
  const seen = new Set(VERIFICATION_QUEUE.map((q) => q.id))
  const rows: VerificationRow[] = []
  for (const e of [...events].filter((e) => e.type === "verification_request").sort((a, b) => b.at - a.at)) {
    const key = verificationKey(e)
    if (!key || seen.has(key)) continue
    seen.add(key)
    const d = e.data
    const kind = (["company", "university", "faculty"] as const).find((k) => k === d.kind) ?? "company"
    const uni = str(d.university) ? universityById(str(d.university)!) : undefined
    const cityId = str(d.city) as CityId | undefined
    const city = cityId && CITIES[cityId] ? CITIES[cityId] : cityId ? same(cityId) : undefined
    const parts: Txt[] = []
    if (kind === "company") {
      parts.push(str(d.cr) ? { ar: `سجل تجاري ${str(d.cr)}`, en: `CR ${str(d.cr)}` } : { ar: "دون رقم سجل تجاري بعد", en: "No CR number yet" })
      if (city) parts.push(city)
      const sector = str(d.sector) as SectorId | undefined
      if (sector && SECTORS[sector]) parts.push(SECTORS[sector])
    } else {
      const dept = DEPARTMENTS.find((x) => x.id === str(d.department))
      if (dept) parts.push(dept.name)
      if (uni) parts.push(uni.short)
      if (str(d.domain)) parts.push(same(`@${str(d.domain)}`))
      if (city) parts.push(city)
      if (kind === "faculty") parts.push({ ar: "يعتمدها مكتب الجامعة", en: "approved by the university office" })
    }
    const name: Txt =
      kind === "university" && uni ? uni.name
      : str(d.name) ? same(str(d.name)!)
      : str(d.person) ? same(str(d.person)!)
      : { ar: "مساحة جديدة", en: "New workspace" }
    rows.push({
      id: key, kind, name,
      detail: { ar: parts.map((p) => p.ar).join(" · "), en: parts.map((p) => p.en).join(" · ") },
      by: [str(d.person), str(d.email)].filter(Boolean).join(" · "),
      days: 0, at: e.at,
    })
  }
  return [...rows, ...VERIFICATION_QUEUE]
}

/* ---------- Jobs moderation ---------- */

export type JobStatus = "review" | "active" | "draft" | "closed" | "expired" | "archived" | "returned" | "removed"
export type JobRow = { key: string; title: Txt; company?: string; companyName: Txt; city: Txt; status: JobStatus; applicants: number; days?: number; at?: number }

/** A staff decision changes what state the job is in. */
function effectiveJob(status: JobStatus, decision?: string): JobStatus {
  if (decision === "approved") return "active"
  if (decision === "rejected") return "returned"
  if (decision === "removed") return "removed"
  return status
}

/** Jobs posted on the site since, then every job on the platform in every state, with staff decisions applied. */
export function jobRows(events: StoredEvent[], decisions: Record<string, string>): JobRow[] {
  const name = (id: string) => COMPANIES.find((c) => c.id === id)?.name ?? same(id)
  const seen = new Set(JOBS.map((j) => j.id))
  const live: JobRow[] = events.filter((e) => e.type === "job_posted").map((e) => {
    const city = str(e.data.city) as CityId | undefined
    const company = str(e.data.company)
    return {
      key: `job:${e.id.toLowerCase().replace(/[^\w.-]/g, "").slice(0, 60)}`,
      title: same(str(e.data.title) ?? "—"),
      company, companyName: company ? name(company) : { ar: "منشأة على موك هب", en: "A company on MockHub" },
      city: city && CITIES[city] ? CITIES[city] : same(city ?? "—"),
      status: "review", applicants: 0, at: e.at,
    }
  })
  const rows: JobRow[] = [
    ...live,
    ...JOBS.map((j) => ({ key: `request:${j.id}`, title: j.title, company: j.company, companyName: name(j.company), city: CITIES[j.city], status: j.status as JobStatus, applicants: j.applicants, days: j.days })),
    ...COMPANY_JOBS.filter((j) => !seen.has(j.id)).map((j) => ({ key: `request:${j.id}`, title: j.title, company: "namaa", companyName: name("namaa"), city: CITIES[j.city], status: j.status as JobStatus, applicants: j.applicants, days: j.days })),
  ]
  return rows.map((r) => ({ ...r, status: effectiveJob(r.status, decisions[r.key]) }))
}

/* ---------- Investors ---------- */

const EMAIL = /^[^\s@]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/

/** The pipeline key of a meeting request from the hub: the email when there is one. */
export function investorKeyOf(e: StoredEvent) {
  const email = str(e.data.email)?.toLowerCase()
  return email && EMAIL.test(email) ? `investor:${email}` : `investor:m-${e.id.toLowerCase().replace(/[^\w.-]/g, "").slice(0, 40)}`
}

const STAGES: InvestorStage[] = ["request", "meeting", "outcome", "verified", "invited"]
const stageOf = (decision: string | undefined, fallback: InvestorStage) => (decision && (STAGES as string[]).includes(decision) ? (decision as InvestorStage) : fallback)

function newInvestorRequests(events: StoredEvent[], decisions: Record<string, string>) {
  const known = new Set(INVESTORS.map((i) => i.key))
  let n = INVESTORS.filter((i) => stageOf(decisions[i.key], i.stage) === "request").length
  for (const e of events.filter((x) => x.type === "meeting_request")) {
    const key = investorKeyOf(e)
    if (known.has(key)) continue
    known.add(key)
    if (stageOf(decisions[key], "request") === "request") n++
  }
  return n
}

/* ---------- Counts ---------- */

export type WaitingKey = "verification" | "moderation" | "investors" | "consulting" | "support" | "message-reports"
export type WaitingCounts = Partial<Record<WaitingKey, number>>

const requestOpen = (r: { id: string; state: string }, decisions: Record<string, string>) => !decisions[`request:${r.id}`] && r.state !== "handled" && r.state !== "shipped"

/** What is waiting on this role, from the same rows the pages show. Sections the role can't open are left out. */
export async function waitingCounts(role: StaffRole, events: StoredEvent[], decisions: Record<string, string>): Promise<WaitingCounts> {
  const out: WaitingCounts = {}
  const can = (s: AdminSection) => canSee(role, s)
  if (can("verification")) out.verification = verificationRows(events).filter((q) => !decisions[q.id]).length
  if (can("moderation")) out.moderation = jobRows(events, decisions).filter((j) => j.status === "review").length + USER_REPORTS.filter((r) => !decisions[`report:${r.id}`]).length
  if (can("investors")) out.investors = newInvestorRequests(events, decisions)
  if (can("consulting")) out.consulting = REQUESTS.consulting.filter((r) => requestOpen(r, decisions)).length
  if (can("support")) out.support = (await loadSupportThreads()).filter((t) => t.status === "open").length
  if (can("message-reports")) out["message-reports"] = MESSAGE_REPORTS.filter((r) => !decisions[`msgreport:${r.id}`]).length
  return out
}

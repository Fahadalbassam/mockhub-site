"use server"

import { revalidatePath } from "next/cache"
import { verifyTotp } from "@/lib/server/totp"
import { audit, getDecision, setDecision } from "@/lib/server/events"
import {
  adminConfigured, bumpTries, checkPassword, clearFailures, clearSecondStep, createSession, endSession, isLocked,
  MAX_TRIES, readSecondStep, recordFailure, startSecondStep, totpConfigured,
} from "@/lib/server/admin-auth"
import { guardDecision, guardSection } from "@/lib/server/admin-guard"
import { readMarket, writeMarket, writeMarketRows } from "@/lib/server/market-store"
import { sectionOfKey, sectionOfView } from "@/lib/data/admin-roles"
import { addAnnouncement, isSupportThread, readOverlay, writeOverlay } from "@/lib/server/admin-store"
import { SUPPORT_THREADS, type SupportMessage } from "@/lib/data/admin-support"
import { MESSAGE_REPORTS, MESSAGE_REPORT_DECISIONS, type MessageReportDecision } from "@/lib/data/admin-message-reports"
import { ANNOUNCE_PRODUCTS, AUDIENCES, reachOf, type Announcement, type AnnounceProduct, type Audience } from "@/lib/data/admin-announcements"
import { COMPANIES, PEOPLE } from "@/lib/data"
import { checkMarketRow, MARKET_MAX_ROWS, MARKET_PROVIDER_LIST, type MarketProviderId, type MarketRow } from "@/lib/data/admin-market"

/*
 * Server-action redirects render the target inside the same request and skip
 * proxy.ts, which is what maps admin.<domain>/x to the admin pages. So these
 * actions return where to go next and the form navigates there for real.
 */
export type FormState = { error?: string; next?: string } | undefined

export async function passwordStep(_: FormState, form: FormData): Promise<FormState> {
  if (!adminConfigured()) return { error: "not-configured" }
  const email = String(form.get("email") ?? "")
  const password = String(form.get("password") ?? "")
  // Five wrong passwords or codes from this email and address: wait 15 minutes, whatever is typed.
  if (await isLocked(email)) return { error: "locked" }
  // Same answer whether the email or the password is wrong.
  if (!checkPassword(email, password)) return { error: (await recordFailure(email)) ? "locked" : "wrong" }
  await startSecondStep(email)
  return { next: totpConfigured() ? "/signin?step=code" : "/setup" }
}

export async function codeStep(_: FormState, form: FormData): Promise<FormState> {
  const step = await readSecondStep()
  if (!step || !totpConfigured()) return { next: "/signin" }
  if (step.tries >= MAX_TRIES || (await isLocked(step.email))) {
    await clearSecondStep()
    return { error: "locked" }
  }
  const code = String(form.get("code") ?? "").replace(/\D/g, "")
  if (!verifyTotp(process.env.ADMIN_TOTP_SECRET!, code)) {
    // Wrong codes count towards the same lock as wrong passwords, so starting over doesn't reset them.
    if (await recordFailure(step.email)) {
      await clearSecondStep()
      return { error: "locked" }
    }
    await bumpTries(step)
    return { error: "code" }
  }
  await clearFailures(step.email)
  await createSession(step.email)
  await audit(step.email, "sign_in", "admin")
  return { next: "/" }
}

export async function signOutAdmin() {
  await endSession()
}

/** Approve or reject a workspace, verify or invite an investor, mark a request handled. */
export async function decide(form: FormData) {
  const key = String(form.get("key") ?? "").toLowerCase()
  const value = String(form.get("value") ?? "")
  if (!/^(investor|workspace|faculty|request|company|university|job|report):[\w.@+-]{1,120}$/.test(key) || !/^[a-z_]{2,20}$/.test(value)) return
  // Each role decides only in its own sections (lib/data/admin-roles.ts).
  const section = sectionOfKey(key)
  const session = section ? await guardDecision(section) : null
  if (!session) return
  await setDecision(key, value)
  await audit(session.email, value, key)
  revalidatePath("/[lang]/admin", "layout")
}

/* ---------- Universities registry (docs/PLATFORM-LOGIC.md) ---------- */

const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/
const EMAIL = /^[^\s@]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/
const UNI_STATUS = ["not_on_platform", "invited", "active", "paused"]

async function readList(key: string, seed: string[]): Promise<string[]> {
  const raw = await getDecision(key)
  if (!raw) return seed
  try {
    const v = JSON.parse(raw)
    return Array.isArray(v) ? v.map(String) : seed
  } catch {
    return seed
  }
}

export type UniversityOp =
  | { op: "status"; id: string; value: string }
  | { op: "add_domain" | "remove_domain"; id: string; value: string; seed: string[] }
  | { op: "invite_admin" | "remove_admin"; id: string; value: string; seed: string[] }
  | { op: "add_university"; id: string; value: string }

/** Status, domains, admins and new universities. Every change goes to the audit log. */
export async function universityAction(input: UniversityOp): Promise<{ ok: boolean }> {
  const session = await guardDecision("universities")
  if (!session) return { ok: false }
  const id = String(input.id ?? "").toLowerCase()
  if (!/^[a-z0-9-]{2,40}$/.test(id)) return { ok: false }
  const value = String(input.value ?? "").trim().toLowerCase()

  if (input.op === "status") {
    if (!UNI_STATUS.includes(value)) return { ok: false }
    await setDecision(`unistatus:${id}`, value)
    // The public site reads workspace:<id>; keep the university office's view in step.
    if (value === "active") await setDecision(`workspace:${id}`, "approved")
    else if (value === "paused") await setDecision(`workspace:${id}`, "suspended")
    await audit(session.email, `university_${value}`, `university:${id}`)
  } else if (input.op === "add_domain" || input.op === "remove_domain") {
    if (!DOMAIN.test(value)) return { ok: false }
    const list = await readList(`unidomains:${id}`, input.seed)
    const next = input.op === "add_domain" ? [...new Set([...list, value])] : list.filter((d) => d !== value)
    await setDecision(`unidomains:${id}`, JSON.stringify(next))
    await audit(session.email, input.op, `university:${id}:${value}`)
  } else if (input.op === "invite_admin" || input.op === "remove_admin") {
    if (!EMAIL.test(value)) return { ok: false }
    const list = await readList(`uniadmins:${id}`, input.seed)
    const next = input.op === "invite_admin" ? [...new Set([...list, value])] : list.filter((d) => d !== value)
    await setDecision(`uniadmins:${id}`, JSON.stringify(next))
    // Read by the sign-in through POST /api/status, so only invited addresses see "university office".
    await setDecision(`uniadmin:${value}`, input.op === "invite_admin" ? "invited" : "removed")
    await audit(session.email, input.op, `university:${id}:${value}`)
  } else if (input.op === "add_university") {
    let entry: { id: string; ar: string; en: string; city: string; domain: string }
    try {
      entry = JSON.parse(String(input.value))
    } catch {
      return { ok: false }
    }
    if (!entry.ar || !DOMAIN.test(String(entry.domain).toLowerCase())) return { ok: false }
    const extra = await readList("uniextra", [])
    await setDecision("uniextra", JSON.stringify([...extra, JSON.stringify({ ...entry, id })]))
    await audit(session.email, "add_university", `university:${id}`)
  }
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true }
}

/** Admin company states → the workspace states the public site reads. */
const COMPANY_TO_WORKSPACE = { verified: "approved", active: "approved", info_requested: "info_requested", suspended: "suspended" } as const

/**
 * Company verification, more information, suspension and restoring. Written to
 * workspace:<id>, the one key the public site and the verification queue read.
 */
export async function companyAction(id: string, value: "verified" | "info_requested" | "suspended" | "active"): Promise<{ ok: boolean }> {
  const session = await guardDecision("companies")
  if (!session) return { ok: false }
  if (!/^[a-z0-9-]{2,40}$/.test(id) || !["verified", "info_requested", "suspended", "active"].includes(value)) return { ok: false }
  await setDecision(`workspace:${id}`, COMPANY_TO_WORKSPACE[value])
  await audit(session.email, `company_${value}`, `company:${id}`)
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true }
}

/* ---------- Private views (docs/PLATFORM-LOGIC.md → Privacy: every private view goes to the audit log) ---------- */

/** Called when staff open a company sheet, a person, a university's admins, an investor record or a report. */
export async function logView(target: string): Promise<{ ok: boolean }> {
  const t = String(target ?? "").toLowerCase()
  if (!/^(company|person|university|investor|report|job|workspace|thread|msgreport):[\w.@+-]{1,120}$/.test(t)) return { ok: false }
  const section = sectionOfView(t)
  const session = section ? await guardSection(section) : null
  if (!session) return { ok: false }
  await audit(session.email, "viewed", t)
  return { ok: true }
}

/* ---------- Market and salary data ---------- */

const isProvider = (id: string): id is MarketProviderId => MARKET_PROVIDER_LIST.some((p) => p.id === id)

/**
 * Sync pulls the provider's latest release into the store; refresh re-reads
 * what is stored and rebuilds the figures the calculator uses. Both record
 * their time and go to the audit log.
 */
export async function marketAction(op: "sync" | "refresh", provider: string): Promise<{ ok: boolean; at?: number }> {
  const session = await guardDecision("market-data")
  if (!session || !isProvider(provider) || (op !== "sync" && op !== "refresh")) return { ok: false }
  const p = MARKET_PROVIDER_LIST.find((x) => x.id === provider)!
  if (op === "sync" && !p.syncs) return { ok: false }
  const current = (await readMarket())[provider]
  const at = Date.now()
  await writeMarket(provider, op === "sync" ? { ...current, lastSync: at, lastRefresh: at } : { ...current, lastRefresh: at })
  await audit(session.email, op === "sync" ? "market_sync" : "market_refresh", `market:${provider}`)
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true, at }
}

/** A CSV parsed and checked in the browser, checked again here, then stored for the chosen provider. */
export async function marketUpload(input: { provider: string; file: string; rows: Record<string, string>[] }): Promise<{ ok: boolean; rows?: number; at?: number }> {
  const session = await guardDecision("market-data")
  if (!session || !isProvider(input.provider) || !Array.isArray(input.rows)) return { ok: false }
  if (input.rows.length === 0 || input.rows.length > MARKET_MAX_ROWS) return { ok: false }
  const rows: MarketRow[] = []
  for (const cells of input.rows) {
    const checked = checkMarketRow(cells ?? {})
    if (!checked.row) return { ok: false }
    rows.push(checked.row)
  }
  const file = String(input.file ?? "upload.csv").replace(/[^\w.\- ]/g, "").slice(0, 80) || "upload.csv"
  const at = Date.now()
  const current = (await readMarket())[input.provider]
  await writeMarketRows(input.provider, rows)
  await writeMarket(input.provider, { ...current, rows: rows.length, lastRefresh: at, lastUpload: { at, file, rows: rows.length, by: session.email } })
  await audit(session.email, "market_upload", `market:${input.provider}:${file}:${rows.length}`)
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true, rows: rows.length, at }
}

/* ---------- Support inbox ---------- */

export type SupportOp = { op: "reply" | "note"; id: string; text: string } | { op: "assign" | "unassign" | "solve" | "reopen"; id: string }
export type SupportResult = FormState & { message?: SupportMessage; assignee?: string | null }

const SUPPORT_AUDIT = { reply: "support_reply", note: "support_note", assign: "support_assign", unassign: "support_unassign", solve: "support_solved", reopen: "support_reopened" } as const

/**
 * Replies (the person sees them), internal notes (staff only), assigning and
 * status. Stored on top of the seed thread; every step goes to the audit log.
 */
export async function supportAction(input: SupportOp): Promise<SupportResult> {
  const session = await guardDecision("support")
  if (!session) return { error: "role" }
  const id = String(input?.id ?? "")
  if (!isSupportThread(id) || !(input.op in SUPPORT_AUDIT)) return { error: "invalid" }
  const seed = SUPPORT_THREADS.find((t) => t.id === id)!
  const overlay = await readOverlay(id)
  const result: SupportResult = { next: `/support?t=${id}` }
  if (input.op === "reply" || input.op === "note") {
    const text = String(input.text ?? "").trim().slice(0, 2000)
    if (!text) return { error: "empty" }
    const message: SupportMessage = { id: `${id}-${crypto.randomUUID().slice(0, 8)}`, from: input.op === "reply" ? "staff" : "note", text: { ar: text, en: text }, at: Date.now(), by: session.email }
    overlay.added = [...(overlay.added ?? []), message]
    // A reply hands the next step to the person; a note changes nothing for them.
    if (input.op === "reply") overlay.status = "waiting"
    if (input.op === "reply" && !(overlay.assignee ?? seed.assignee)) overlay.assignee = session.email
    result.message = message
  } else if (input.op === "assign") {
    overlay.assignee = session.email
    result.assignee = session.email
  } else if (input.op === "unassign") {
    overlay.assignee = null
    result.assignee = null
  } else {
    overlay.status = input.op === "solve" ? "solved" : "open"
  }
  await writeOverlay(id, overlay)
  await audit(session.email, SUPPORT_AUDIT[input.op], `thread:${id}`)
  revalidatePath("/[lang]/admin", "layout")
  return result
}

/* ---------- Reported messages ---------- */

const REPORT_AUDIT: Record<MessageReportDecision, string> = { removed: "message_removed", warned: "sender_warned", dismissed: "message_report_dismissed" }

/** Remove the message, warn its sender, or dismiss the report. Moderators only; audit-logged. */
export async function messageReportAction(id: string, value: MessageReportDecision): Promise<FormState> {
  const session = await guardDecision("message-reports")
  if (!session) return { error: "role" }
  if (!MESSAGE_REPORTS.some((r) => r.id === id) || !MESSAGE_REPORT_DECISIONS.includes(value)) return { error: "invalid" }
  await setDecision(`msgreport:${id}`, value)
  await audit(session.email, REPORT_AUDIT[value], `msgreport:${id}`)
  revalidatePath("/[lang]/admin", "layout")
  return { next: `/message-reports?r=${id}` }
}

/* ---------- Announcements ---------- */

/** A short notice in both languages to chosen roles on one product, now or at a set time. Super admin only. */
export type AnnounceState = FormState & { item?: Announcement }

export async function sendAnnouncement(_: AnnounceState, form: FormData): Promise<AnnounceState> {
  const session = await guardDecision("announcements")
  if (!session) return { error: "role" }
  const field = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max)
  const title = { ar: field("title_ar", 80), en: field("title_en", 80) }
  const body = { ar: field("body_ar", 400), en: field("body_en", 400) }
  if (!title.ar || !body.ar) return { error: "arabic" }
  const audience = form.getAll("audience").map(String).filter((a): a is Audience => (AUDIENCES as readonly string[]).includes(a))
  if (audience.length === 0) return { error: "audience" }
  const product = String(form.get("product") ?? "all") as AnnounceProduct
  if (!ANNOUNCE_PRODUCTS.includes(product)) return { error: "invalid" }
  let at = Date.now()
  if (form.get("when") === "later") {
    // datetime-local carries no zone; MockHub schedules in Riyadh time (UTC+3).
    const local = field("at", 16)
    const parsed = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) ? Date.parse(`${local}:00+03:00`) : NaN
    if (!Number.isFinite(parsed) || parsed < Date.now() || parsed > Date.now() + 90 * 86400000) return { error: "time" }
    at = parsed
  }
  const item: Announcement = {
    id: `an-${crypto.randomUUID().slice(0, 8)}`,
    title: { ar: title.ar, en: title.en || title.ar },
    body: { ar: body.ar, en: body.en || body.ar },
    audience, product, at, reach: reachOf(audience, product), by: session.email,
  }
  await addAnnouncement(item)
  const scheduled = at > Date.now() + 60_000
  await audit(session.email, scheduled ? "announcement_scheduled" : "announcement_sent", `announcement:${item.id}`)
  revalidatePath("/[lang]/admin", "layout")
  return { next: `/announcements?sent=${item.id}`, item: { ...item, scheduled } }
}

/* ---------- View as (read only) ---------- */

/** Logged when staff open a person's public profile or a company's public page from the admin. Nothing else changes. */
export async function logViewAs(target: string): Promise<FormState> {
  const t = String(target ?? "").toLowerCase()
  const [kind, id] = t.split(":")
  const known = kind === "person" ? PEOPLE.some((p) => p.id === id) : kind === "company" ? COMPANIES.some((c) => c.id === id) : false
  if (!known) return { error: "invalid" }
  const session = await guardSection(kind === "person" ? "people" : "companies")
  if (!session) return { error: "role" }
  await audit(session.email, "viewed_as", t)
  return {}
}

/* ---------- MockHub for universities ---------- */

/**
 * A join request from hub /universities: invite the official contact (creates the
 * invite and marks the university invited), ask for more, or decline. Audit-logged.
 */
export async function joinRequestAction(input: { id: string; value: "invited" | "info" | "declined"; university?: string; email?: string; domains?: string[]; admins?: string[] }): Promise<{ ok: boolean }> {
  const session = await guardDecision("universities")
  if (!session) return { ok: false }
  const id = String(input.id ?? "").toLowerCase()
  if (!/^[a-z0-9-]{2,64}$/.test(id) || !["invited", "info", "declined"].includes(input.value)) return { ok: false }
  await setDecision(`joinreq:${id}`, input.value)
  if (input.value === "invited" && input.university && input.email) {
    const uni = String(input.university).toLowerCase()
    const email = String(input.email).trim().toLowerCase()
    if (/^[a-z0-9-]{2,40}$/.test(uni) && EMAIL.test(email)) {
      const admins = await readList(`uniadmins:${uni}`, Array.isArray(input.admins) ? input.admins.map(String) : [])
      await setDecision(`uniadmins:${uni}`, JSON.stringify([...new Set([...admins, email])]))
      await setDecision(`uniadmin:${email}`, "invited")
      const status = await getDecision(`unistatus:${uni}`)
      if (status !== "active") await setDecision(`unistatus:${uni}`, "invited")
      await audit(session.email, "invite_admin", `university:${uni}:${email}`)
    }
  }
  await audit(session.email, `join_request_${input.value}`, `joinreq:${id}`)
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true }
}

/** The salary bands table (major × the five percentiles) behind the quick estimate and the full value. */
export async function bandsAction(rows: { major: string; p10: number; p25: number; p50: number; p75: number; p90: number }[]): Promise<{ ok: boolean }> {
  const session = await guardDecision("market-data")
  if (!session || !Array.isArray(rows) || rows.length === 0 || rows.length > 60) return { ok: false }
  const clean = []
  for (const r of rows) {
    const nums = [r.p10, r.p25, r.p50, r.p75, r.p90].map(Number)
    if (!/^[a-z0-9-]{2,30}$/.test(String(r.major)) || nums.some((n) => !Number.isFinite(n) || n < 1000 || n > 200000)) return { ok: false }
    if (nums.some((n, i) => i > 0 && n < nums[i - 1])) return { ok: false }
    clean.push({ major: String(r.major), p10: nums[0], p25: nums[1], p50: nums[2], p75: nums[3], p90: nums[4] })
  }
  await setDecision("bands", JSON.stringify(clean))
  await audit(session.email, "salary_bands_saved", `market:bands:${clean.length}`)
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true }
}

/** Take published research off the incubator site, with a reason the university is told. */
export async function researchModeration(input: { id: string; value: "removed" | "approved"; reason?: string }): Promise<{ ok: boolean }> {
  const session = await guardDecision("moderation")
  if (!session) return { ok: false }
  const id = String(input.id ?? "")
  if (!/^[\w-]{2,64}$/.test(id) || !["removed", "approved"].includes(input.value)) return { ok: false }
  const reason = String(input.reason ?? "").trim().slice(0, 300)
  if (input.value === "removed" && reason.length < 5) return { ok: false }
  const { upsertRecord } = await import("@/lib/server/records")
  await upsertRecord("research", { id, at: Date.now(), published: input.value === "approved", reason: input.value === "removed" ? reason : undefined, by: "mockhub" })
  await setDecision(`research:${id}`, input.value)
  await audit(session.email, input.value === "removed" ? "research_unpublished" : "research_republished", `research:${id}`)
  revalidatePath("/[lang]/admin", "layout")
  return { ok: true }
}

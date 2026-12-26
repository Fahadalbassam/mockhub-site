import "server-only"
import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto"
import { cookies, headers } from "next/headers"
import { kv, kvConnected } from "@/lib/server/kv"
import { STAFF_ROLES, type StaffRole } from "@/lib/data/admin-roles"

/*
 * Staff sign-in for admin.<domain>: email + password, then an authenticator
 * code. The session is a signed, short-lived HttpOnly cookie on the admin
 * host only (no Domain attribute, so other subdomains never receive it).
 */

const SESSION_COOKIE = "mockhub_admin"
const STEP_COOKIE = "mockhub_admin_step"
const LOCK_COOKIE = "mockhub_admin_lock"
const TTL = 60 * 60 * 2 // two hours
export const MAX_TRIES = 5

function secret() {
  return process.env.ADMIN_SESSION_SECRET ?? `${process.env.ADMIN_PASSWORD_HASH ?? ""}:${process.env.ADMIN_TOTP_SECRET ?? ""}`
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url")
}

function pack(data: object) {
  const body = Buffer.from(JSON.stringify(data)).toString("base64url")
  return `${body}.${sign(body)}`
}

function unpack<T>(token: string | undefined): T | null {
  if (!token) return null
  const [body, sig] = token.split(".")
  if (!body || !sig) return null
  const good = Buffer.from(sign(body))
  const given = Buffer.from(sig)
  if (good.length !== given.length || !timingSafeEqual(good, given)) return null
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString()) as T
  } catch {
    return null
  }
}

export const adminConfigured = () => Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH)

/**
 * Open preview: until staff sign-in is set up (ADMIN_EMAIL and
 * ADMIN_PASSWORD_HASH in Vercel), the admin opens for anyone with the link as
 * a super-admin preview, so it can be shown. Setting those two variables locks
 * it again behind the address list, the password and the authenticator code.
 */
export const adminPreview = () => !adminConfigured()
export const PREVIEW_EMAIL = "preview"
export const totpConfigured = () => Boolean(process.env.ADMIN_TOTP_SECRET)

/*
 * Staff list. ADMIN_EMAIL is always the super admin. ADMIN_STAFF adds more
 * people, comma-separated: "email:role" (shares ADMIN_PASSWORD_HASH) or
 * "email:role:scrypt:<salt>:<hash>" (their own password, from
 * scripts/admin-hash.mjs). Roles: super_admin, moderator, data_editor, support.
 * Everyone uses the one authenticator secret (ADMIN_TOTP_SECRET).
 */
type StaffEntry = { email: string; role: StaffRole; hash?: string }

export function staffList(): StaffEntry[] {
  const out: StaffEntry[] = []
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (owner) out.push({ email: owner, role: "super_admin" })
  for (const raw of (process.env.ADMIN_STAFF ?? "").split(",")) {
    const [email, role, ...hash] = raw.trim().split(":")
    const e = email?.trim().toLowerCase()
    const r = role?.trim().toLowerCase() as StaffRole
    if (!e || !e.includes("@") || !STAFF_ROLES.includes(r) || out.some((x) => x.email === e)) continue
    out.push({ email: e, role: r, hash: hash.length ? hash.join(":") : undefined })
  }
  return out
}

/** The staff role for this email, or null when it isn't on the staff list. */
export function staffRole(email: string): StaffRole | null {
  const e = email.trim().toLowerCase()
  return staffList().find((x) => x.email === e)?.role ?? null
}

/**
 * Hash format: scrypt:<salt hex>:<hash hex>, made by scripts/admin-hash.mjs.
 * Colons, not dollar signs, so env loaders never try to expand it.
 */
export function checkPassword(email: string, password: string) {
  const e = email.trim().toLowerCase()
  const entry = staffList().find((x) => x.email === e)
  const stored = entry?.hash ?? process.env.ADMIN_PASSWORD_HASH
  if (!entry || !stored) return false
  const [algo, salt, hash] = stored.split(":")
  if (algo !== "scrypt" || !salt || !hash) return false
  const got = scryptSync(password, Buffer.from(salt, "hex"), 64)
  const exp = Buffer.from(hash, "hex")
  return got.length === exp.length && timingSafeEqual(got, exp)
}

type Step = { email: string; exp: number; tries: number }
export type AdminSession = { email: string; role: StaffRole; exp: number }

const base = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/" }

export async function startSecondStep(email: string) {
  ;(await cookies()).set(STEP_COOKIE, pack({ email, exp: Date.now() + 5 * 60_000, tries: 0 } satisfies Step), { ...base, maxAge: 300 })
}

export async function readSecondStep() {
  const s = unpack<Step>((await cookies()).get(STEP_COOKIE)?.value)
  return s && s.exp > Date.now() ? s : null
}

export async function bumpTries(step: Step) {
  ;(await cookies()).set(STEP_COOKIE, pack({ ...step, tries: step.tries + 1 }), { ...base, maxAge: 300 })
}

export async function clearSecondStep() {
  ;(await cookies()).delete(STEP_COOKIE)
}

export async function createSession(email: string) {
  const role = staffRole(email)
  if (!role) return
  const jar = await cookies()
  jar.delete(STEP_COOKIE)
  jar.set(SESSION_COOKIE, pack({ email, role, exp: Date.now() + TTL * 1000 } satisfies AdminSession), { ...base, maxAge: TTL })
}

/**
 * The session carries the role it was signed in with; it is checked against
 * the staff list on every read, so removing someone or changing their role
 * in Vercel takes effect at the next request (the lower of the two wins).
 */
export async function readAdminSession(): Promise<AdminSession | null> {
  if (adminPreview()) return { email: PREVIEW_EMAIL, role: "super_admin", exp: Date.now() + 60 * 60 * 1000 }
  const s = unpack<AdminSession>((await cookies()).get(SESSION_COOKIE)?.value)
  if (!s || s.exp <= Date.now()) return null
  const role = staffRole(s.email)
  if (!role) return null
  return { ...s, role: role === s.role ? role : role === "super_admin" ? s.role : role }
}

export async function endSession() {
  ;(await cookies()).delete(SESSION_COOKIE)
}

/* ---------- Lockout: 5 wrong passwords or codes in a row → 15 minutes ---------- */

export const LOCK_AFTER = 5
const LOCK_SECONDS = 15 * 60

type Lock = { n: number; until: number }
const memory = new Map<string, Lock>()

async function clientIp() {
  const h = await headers()
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown"
}

/** Per email + IP, hashed so neither is stored in the clear. */
async function lockKey(email: string) {
  const id = createHash("sha256").update(`${email.trim().toLowerCase()}|${await clientIp()}`).digest("hex").slice(0, 32)
  return `mockhub:adminlock:${id}`
}

/*
 * Counted in the store when it's connected (shared across server instances),
 * otherwise in this instance's memory; a signed cookie backs both up for the browser.
 */
async function readFailures(key: string): Promise<number> {
  let n = 0
  if (kvConnected) n = Number((await kv<string>("GET", key)) ?? 0) || 0
  else {
    const m = memory.get(key)
    if (m && m.until > Date.now()) n = m.n
  }
  const c = unpack<Lock & { k: string }>((await cookies()).get(LOCK_COOKIE)?.value)
  if (c && c.k === key && c.until > Date.now()) n = Math.max(n, c.n)
  return n
}

export async function isLocked(email: string) {
  return (await readFailures(await lockKey(email))) >= LOCK_AFTER
}

/** Records one wrong password or code; returns true once the limit is reached. */
export async function recordFailure(email: string) {
  const key = await lockKey(email)
  let n: number
  if (kvConnected) {
    n = Number(await kv<number>("INCR", key)) || (await readFailures(key)) + 1
    if (n === 1 || n === LOCK_AFTER) await kv("EXPIRE", key, LOCK_SECONDS)
  } else {
    n = (await readFailures(key)) + 1
    if (memory.size > 1000) for (const [k, v] of memory) if (v.until <= Date.now()) memory.delete(k)
    memory.set(key, { n, until: Date.now() + LOCK_SECONDS * 1000 })
  }
  n = Math.max(n, (await readFailures(key)))
  ;(await cookies()).set(LOCK_COOKIE, pack({ k: key, n, until: Date.now() + LOCK_SECONDS * 1000 }), { ...base, maxAge: LOCK_SECONDS })
  return n >= LOCK_AFTER
}

/** A full sign-in (password and code) clears the count. */
export async function clearFailures(email: string) {
  const key = await lockKey(email)
  if (kvConnected) await kv("DEL", key)
  memory.delete(key)
  ;(await cookies()).delete(LOCK_COOKIE)
}

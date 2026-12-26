"use client"

import * as React from "react"
import type { Role } from "@/lib/routes"
import { sharedCookieDomain } from "@/lib/sites"

/*
 * The account lives in the browser: one record per email in localStorage,
 * and a small session cookie on the parent domain so every subdomain (and the
 * proxy) knows who is signed in.
 */

/** Organisations are workspaces people join with a role. */
export type Workspace = {
  kind: "company" | "university"
  id: string
  name: string
  role: "owner" | "admin" | "recruiter" | "faculty"
  /** "review" until staff decide; the other values come back from the admin through /api/status. */
  status: WorkspaceState
}

export type WorkspaceState = "review" | "approved" | "info_requested" | "rejected" | "suspended"
const STATES: WorkspaceState[] = ["review", "approved", "info_requested", "rejected", "suspended"]

/**
 * A stable id for a new company workspace: from the commercial registration
 * number when there is one, otherwise a slug of the name plus a short random
 * part. The seed company keeps its own id for its own people only.
 */
export function companyWorkspaceId(input: { email: string; name?: string; cr?: string; current?: string }) {
  if (input.current && input.current !== "new" && input.current !== "namaa") return input.current
  if (input.email.trim().toLowerCase().endsWith("@namaa.example.com")) return "namaa"
  const cr = (input.cr ?? "").replace(/\D/g, "")
  if (cr.length >= 6) return `cr-${cr.slice(0, 15)}`
  const slug = (input.name ?? "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24)
  const rand = Math.random().toString(36).slice(2, 7).padEnd(5, "0")
  return `${slug || "co"}-${rand}`
}

export type Account = {
  email: string
  name: string
  role: Role
  university?: string
  workspace?: Workspace
  onboarded: boolean
  answers: Record<string, unknown>
  checklist: string[]
  saved: string[]
  read: string[]
  created: number
}

const KEY = "mockhub:accounts"
const SESSION = "mockhub_session"
const EVENT = "mockhub:account"

/**
 * `o` is 0 until onboarding is finished, so another subdomain knows to continue it.
 * `w` carries the workspace essentials (id, name, kind, role, status) so it survives
 * moving between subdomains; the name is clipped to keep the cookie small.
 */
type SessionWorkspace = { i: string; n: string; k: "c" | "u"; r: Workspace["role"]; s: WorkspaceState }
type Session = { e: string; n: string; r: Role; u?: string; o?: 0 | 1; w?: SessionWorkspace }

function packWorkspace(w: Workspace | undefined): SessionWorkspace | undefined {
  if (!w) return undefined
  return { i: w.id.slice(0, 60), n: w.name.slice(0, 60), k: w.kind === "company" ? "c" : "u", r: w.role, s: w.status }
}

function unpackWorkspace(w: SessionWorkspace | undefined): Workspace | undefined {
  if (!w || typeof w.i !== "string") return undefined
  return {
    kind: w.k === "c" ? "company" : "university",
    id: w.i,
    name: typeof w.n === "string" ? w.n : "",
    role: w.r ?? (w.k === "c" ? "owner" : "admin"),
    status: STATES.includes(w.s) ? w.s : "review",
  }
}

function sessionOf(a: Account): Session {
  return { e: a.email, n: a.name, r: a.role, u: a.university, o: a.onboarded ? 1 : 0, w: packWorkspace(a.workspace) }
}

const MONTH = 60 * 60 * 24 * 30

function readCookie(name: string) {
  if (typeof document === "undefined") return undefined
  // A leftover host-only cookie with the same name can sit beside the shared one: use the first with a value.
  const hit = document.cookie.split("; ").find((c) => c.startsWith(name + "=") && c.length > name.length + 1)
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : undefined
}

function writeCookie(name: string, value: string, maxAge: number) {
  const domain = sharedCookieDomain(window.location.host)
  // Clear any host-only copy first, so only the shared (parent-domain) cookie remains.
  if (domain) document.cookie = `${name}=; path=/; max-age=0; samesite=lax`
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax${domain ? `; domain=${domain}` : ""}`
}

function readAll(): Record<string, Account> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}")
  } catch {
    return {}
  }
}

function writeAll(all: Record<string, Account>) {
  localStorage.setItem(KEY, JSON.stringify(all))
  window.dispatchEvent(new Event(EVENT))
}

export function readSession(): Session | undefined {
  const raw = readCookie(SESSION)
  if (!raw) return undefined
  try {
    return JSON.parse(raw)
  } catch {
    return undefined
  }
}

export function findAccount(email: string): Account | undefined {
  return readAll()[email.trim().toLowerCase()]
}

/** Signs in, creating the account the first time this email is used. */
export function signIn(input: { email: string; role: Role; name?: string; university?: string; workspace?: Workspace }): Account {
  const email = input.email.trim().toLowerCase()
  const all = readAll()
  const existing = all[email]
  const account: Account = existing ?? {
    email,
    name: input.name ?? nameFromEmail(email),
    role: input.role,
    university: input.university,
    workspace: input.workspace,
    onboarded: false,
    answers: {},
    checklist: [],
    saved: ["j108", "j110"],
    read: [],
    created: Date.now(),
  }
  all[email] = account
  writeAll(all)
  writeCookie(SESSION, JSON.stringify(sessionOf(account)), MONTH)
  window.dispatchEvent(new Event(EVENT))
  return account
}

export function signOut() {
  writeCookie(SESSION, "", 0)
  window.dispatchEvent(new Event(EVENT))
}

export function updateAccount(patch: Partial<Account> | ((a: Account) => Partial<Account>)) {
  const session = readSession()
  if (!session) return
  const all = readAll()
  // Signed in on another subdomain: start this origin's record from the session.
  const current = withSession(all[session.e], session)
  const next = { ...current, ...(typeof patch === "function" ? patch(current) : patch) }
  all[session.e] = next
  writeAll(all)
  const fresh = JSON.stringify(sessionOf(next))
  if (fresh !== JSON.stringify(sessionOf(withSession(undefined, session)))) writeCookie(SESSION, fresh, MONTH)
}

function fromSession(session: Session): Account {
  return {
    email: session.e, name: session.n, role: session.r, university: session.u, onboarded: session.o !== 0,
    workspace: unpackWorkspace(session.w),
    answers: {}, checklist: [], saved: [], read: [], created: Date.now(),
  }
}

/**
 * This origin's record, or one rebuilt from the session. Every workspace change
 * is written to the cookie, so the cookie's workspace is the newest one.
 */
function withSession(stored: Account | undefined, session: Session): Account {
  if (!stored) return fromSession(session)
  const w = unpackWorkspace(session.w)
  if (!w) return stored
  return { ...stored, workspace: stored.workspace && stored.workspace.id === w.id ? { ...stored.workspace, ...w, name: w.name && !stored.workspace.name.startsWith(w.name) ? w.name : stored.workspace.name } : w }
}

export function nameFromEmail(email: string) {
  const local = email.split("@")[0].replace(/[._-]+/g, " ").replace(/\d+/g, "").trim()
  return local ? local.replace(/\b\w/g, (c) => c.toUpperCase()) : email
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", cb)
  }
}

let cacheKey = ""
let cacheValue: Account | null = null

function snapshot(): Account | null {
  // Called on every render of every component that reads the account: compare raw strings first and
  // parse only when the cookie or the stored accounts changed.
  const raw = typeof localStorage === "undefined" ? "" : localStorage.getItem(KEY) ?? ""
  const key = `${document.cookie.includes(SESSION + "=") ? readCookie(SESSION) : ""}|${raw}`
  if (key === cacheKey) return cacheValue
  cacheKey = key
  const session = readSession()
  if (!session) return (cacheValue = null)
  // Signed in on another subdomain: rebuild the record (and its workspace) from the session.
  cacheValue = withSession(readAll()[session.e], session)
  return cacheValue
}

/** The signed-in account, or null. `undefined` while rendering on the server. */
export function useAccount(): Account | null | undefined {
  return React.useSyncExternalStore(subscribe, snapshot, () => undefined)
}

"use client"

import * as React from "react"
import { exampleFor, type Application, type AppStage } from "@/lib/data"

/*
 * Shared workspace data on this browser, so one role's actions show up for
 * another: a student who applies appears in the company's applicants.
 */

export type SharedApplication = { id: string; job: string; email: string; name: string; stage: AppStage; at: number; note?: string }
/** An event or announcement a verified company or university published to the feed (المستجدات). */
export type FeedPost = { id: string; org: string; orgKind: "company" | "university"; type: "event" | "announcement"; title: string; line?: string; when?: string; city?: string; at: number }
type Shared = { applications: SharedApplication[]; withdrawn: string[]; hidden: string[]; drafts: Record<string, unknown>; feedPosts: FeedPost[] }

const KEY = "mockhub:shared"
const EVENT = "mockhub:shared"
const EMPTY: Shared = { applications: [], withdrawn: [], hidden: [], drafts: {}, feedPosts: [] }

function read(): Shared {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }
  } catch {
    return EMPTY
  }
}

export function writeShared(fn: (s: Shared) => Shared) {
  localStorage.setItem(KEY, JSON.stringify(fn(read())))
  window.dispatchEvent(new Event(EVENT))
}

let cacheRaw: string | null = null
let cacheVal: Shared = EMPTY
function snapshot() {
  const raw = localStorage.getItem(KEY)
  if (raw !== cacheRaw) {
    cacheRaw = raw
    cacheVal = read()
  }
  return cacheVal
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", cb)
  }
}

export function useShared(): Shared {
  return React.useSyncExternalStore(subscribe, snapshot, () => EMPTY)
}

/** The signed-in person's applications: seeded history plus anything they applied to here. */
/** A person's applications: the ones they sent here, plus the history of an example account (lib/data/examples.ts). New accounts start empty. */
export function useMyApplications(email: string | undefined): Application[] {
  const shared = useShared()
  return React.useMemo(() => {
    if (!email) return []
    const mine = shared.applications
      .filter((a) => a.email === email)
      .map<Application>((a) => ({ id: a.id, job: a.job, stage: a.stage, days: 0, history: [{ stage: "submitted", date: { ar: "اليوم", en: "Today" } }] }))
    const seeded = (exampleFor(email)?.applications ?? []).filter((a) => !mine.some((m) => m.job === a.job))
    return [...mine, ...seeded].map((a) => (shared.withdrawn.includes(a.id) ? { ...a, stage: "withdrawn" as AppStage } : a))
  }, [shared, email])
}

export function applyTo(job: string, email: string, name: string) {
  const id = `x${Date.now().toString(36)}`
  writeShared((s) => ({ ...s, applications: [{ id, job, email, name, stage: "submitted", at: Date.now() }, ...s.applications] }))
  return id
}

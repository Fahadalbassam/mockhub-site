import "server-only"
import { kv, kvConnected } from "@/lib/server/kv"
import { SUPPORT_THREADS, type SupportMessage, type SupportStatus, type SupportThread } from "@/lib/data/admin-support"
import { SEED_ANNOUNCEMENTS, type Announcement } from "@/lib/data/admin-announcements"

/*
 * What staff add on top of the seed: support replies, notes, assignment and
 * status, and sent announcements. Kept in the Upstash store; without it the
 * seed is shown and the page keeps changes for the current visit.
 */

const SUPPORT = "mockhub:support"
const ANNOUNCEMENTS = "mockhub:announcements"

export type ThreadOverlay = { status?: SupportStatus; assignee?: string | null; added?: SupportMessage[] }

async function readOverlays(): Promise<Record<string, ThreadOverlay>> {
  if (!kvConnected) return {}
  const flat = (await kv<string[]>("HGETALL", SUPPORT)) ?? []
  const out: Record<string, ThreadOverlay> = {}
  for (let i = 0; i < flat.length; i += 2) {
    try {
      out[flat[i]] = JSON.parse(flat[i + 1]) as ThreadOverlay
    } catch {
      /* a broken entry is skipped; the seed thread still shows */
    }
  }
  return out
}

export async function readOverlay(id: string): Promise<ThreadOverlay> {
  if (!kvConnected) return {}
  const raw = await kv<string>("HGET", SUPPORT, id)
  try {
    return raw ? (JSON.parse(raw) as ThreadOverlay) : {}
  } catch {
    return {}
  }
}

export async function writeOverlay(id: string, overlay: ThreadOverlay) {
  await kv("HSET", SUPPORT, id, JSON.stringify({ ...overlay, added: (overlay.added ?? []).slice(-200) }))
}

/** Seed threads with what staff added, newest activity first. */
export async function loadSupportThreads(): Promise<SupportThread[]> {
  const overlays = await readOverlays()
  return SUPPORT_THREADS.map((t) => {
    const o = overlays[t.id]
    if (!o) return t
    return {
      ...t,
      status: o.status ?? t.status,
      assignee: o.assignee === null ? undefined : (o.assignee ?? t.assignee),
      messages: [...t.messages, ...(o.added ?? [])],
    }
  }).sort((a, b) => (b.messages.at(-1)?.at ?? 0) - (a.messages.at(-1)?.at ?? 0))
}

export const isSupportThread = (id: string) => SUPPORT_THREADS.some((t) => t.id === id)

/* ---------- Announcements ---------- */

export async function listAnnouncements(): Promise<Announcement[]> {
  const raw = kvConnected ? ((await kv<string[]>("LRANGE", ANNOUNCEMENTS, 0, 99)) ?? []) : []
  const stored: Announcement[] = []
  for (const r of raw) {
    try {
      stored.push(JSON.parse(r) as Announcement)
    } catch {
      /* skipped */
    }
  }
  const now = Date.now()
  return [...stored, ...SEED_ANNOUNCEMENTS].map((a) => ({ ...a, scheduled: a.at > now })).sort((a, b) => b.at - a.at)
}

export async function addAnnouncement(a: Announcement) {
  await kv("LPUSH", ANNOUNCEMENTS, JSON.stringify(a))
  await kv("LTRIM", ANNOUNCEMENTS, 0, 99)
}

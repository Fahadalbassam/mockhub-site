import "server-only"
import { kv, kvConnected } from "@/lib/server/kv"

export const EVENT_TYPES = [
  "signup", "onboarding_done", "application", "verification_request", "meeting_request", "consulting_request",
  "contact", "card_order", "stand_order", "incubator_application", "job_posted",
] as const
export type EventType = (typeof EVENT_TYPES)[number]
export type StoredEvent = { id: string; type: EventType; data: Record<string, unknown>; at: number }

const KEY = "mockhub:events"

/** Without Upstash, events are kept in this server's memory, shown in the admin on top of the seed activity. */
const g = globalThis as unknown as { __mockhubEvents?: StoredEvent[] }

export function memoryEvents(): StoredEvent[] {
  return g.__mockhubEvents ?? []
}

export async function addEvent(type: EventType, data: Record<string, unknown>) {
  const event: StoredEvent = { id: crypto.randomUUID(), type, data, at: Date.now() }
  if (!kvConnected) {
    g.__mockhubEvents = [event, ...(g.__mockhubEvents ?? [])].slice(0, 300)
    return event
  }
  await kv("LPUSH", KEY, JSON.stringify(event))
  await kv("LTRIM", KEY, 0, 1999)
  return event
}

export async function listEvents(limit = 200): Promise<StoredEvent[] | null> {
  if (!kvConnected) return null
  const raw = await kv<string[]>("LRANGE", KEY, 0, limit - 1)
  return (raw ?? []).map((r) => JSON.parse(r) as StoredEvent)
}

/* Decisions written back by staff and read by the public site. */
const DECISIONS = "mockhub:decisions"

const gd = globalThis as unknown as { __mockhubDecisions?: Record<string, string> }

export async function setDecision(key: string, value: string) {
  if (!kvConnected) {
    gd.__mockhubDecisions = { ...(gd.__mockhubDecisions ?? {}), [key]: value }
    return
  }
  await kv("HSET", DECISIONS, key, value)
}

export async function getDecision(key: string): Promise<string | null> {
  if (!kvConnected) return gd.__mockhubDecisions?.[key] ?? null
  return kv<string>("HGET", DECISIONS, key)
}

export async function allDecisions(): Promise<Record<string, string>> {
  if (!kvConnected) return { ...(gd.__mockhubDecisions ?? {}) }
  const flat = (await kv<string[]>("HGETALL", DECISIONS)) ?? []
  const out: Record<string, string> = {}
  for (let i = 0; i < flat.length; i += 2) out[flat[i]] = flat[i + 1]
  return out
}

/* Audit log: every staff action. */
export async function audit(actor: string, action: string, target: string) {
  await kv("LPUSH", "mockhub:audit", JSON.stringify({ actor, action, target, at: Date.now() }))
  await kv("LTRIM", "mockhub:audit", 0, 999)
}

export async function listAudit() {
  const raw = await kv<string[]>("LRANGE", "mockhub:audit", 0, 199)
  return (raw ?? []).map((r) => JSON.parse(r) as { actor: string; action: string; target: string; at: number })
}

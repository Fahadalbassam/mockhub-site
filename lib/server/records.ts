import "server-only"
import { kv, kvConnected } from "@/lib/server/kv"

/*
 * Small shared records that must cross subdomains (each product has its own
 * browser storage): research the university published, and partnership requests
 * sent to it. Stored in Upstash when connected; otherwise kept in this server's
 * memory, which is enough for one running instance.
 */

export const RECORD_KINDS = ["research", "partnership", "company"] as const
export type RecordKind = (typeof RECORD_KINDS)[number]
export type StoredRecord = { id: string; at: number; [k: string]: unknown }

const g = globalThis as unknown as { __mockhubRecords?: Partial<Record<RecordKind, StoredRecord[]>> }
const mem = () => (g.__mockhubRecords ??= {})
const key = (kind: RecordKind) => `mockhub:records:${kind}`
const LIMIT = 300

export async function listRecords(kind: RecordKind): Promise<StoredRecord[]> {
  if (!kvConnected) return mem()[kind] ?? []
  const raw = (await kv<string[]>("LRANGE", key(kind), 0, LIMIT - 1)) ?? []
  return raw.flatMap((r) => {
    try {
      return [JSON.parse(r) as StoredRecord]
    } catch {
      return []
    }
  })
}

async function save(kind: RecordKind, list: StoredRecord[]) {
  const trimmed = list.slice(0, LIMIT)
  if (!kvConnected) {
    mem()[kind] = trimmed
    return
  }
  await kv("DEL", key(kind))
  if (trimmed.length) await kv("RPUSH", key(kind), ...trimmed.map((r) => JSON.stringify(r)))
}

/** Adds a record, or merges into the one with the same id. */
export async function upsertRecord(kind: RecordKind, item: StoredRecord) {
  const list = await listRecords(kind)
  const i = list.findIndex((r) => r.id === item.id)
  if (i >= 0) list[i] = { ...list[i], ...item }
  else list.unshift(item)
  await save(kind, list)
  return item
}

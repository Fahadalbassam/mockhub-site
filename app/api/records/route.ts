import { NextResponse } from "next/server"
import { listRecords, RECORD_KINDS, upsertRecord, type RecordKind } from "@/lib/server/records"

const isKind = (k: unknown): k is RecordKind => typeof k === "string" && (RECORD_KINDS as readonly string[]).includes(k)

/** Shared records across products: GET ?kind=research|partnership, POST { kind, item }. */
export async function GET(request: Request) {
  const kind = new URL(request.url).searchParams.get("kind")
  if (!isKind(kind)) return NextResponse.json({ items: [] }, { status: 400 })
  return NextResponse.json({ items: await listRecords(kind) }, { headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > 8000) return NextResponse.json({ ok: false }, { status: 413 })
  let body: { kind?: unknown; item?: Record<string, unknown> }
  try {
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const item = body.item
  if (!isKind(body.kind) || !item || typeof item.id !== "string" || !/^[\w-]{2,64}$/.test(item.id)) return NextResponse.json({ ok: false }, { status: 400 })
  const saved = await upsertRecord(body.kind, { ...item, id: item.id, at: typeof item.at === "number" ? item.at : Date.now() })
  return NextResponse.json({ ok: true, item: saved })
}

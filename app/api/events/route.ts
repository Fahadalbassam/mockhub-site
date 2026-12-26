import { NextResponse } from "next/server"
import { addEvent, EVENT_TYPES, type EventType } from "@/lib/server/events"

/**
 * Public-site events (sign-ups, requests, orders) for the admin's live view.
 * Only known types, small payloads, no free-form personal data beyond what
 * the form itself collected.
 */
export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > 4000) return NextResponse.json({ ok: false }, { status: 413 })
  let body: { type?: string; data?: Record<string, unknown> }
  try {
    body = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  if (!body.type || !(EVENT_TYPES as readonly string[]).includes(body.type)) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
  const data = typeof body.data === "object" && body.data ? body.data : {}
  await addEvent(body.type as EventType, data)
  return NextResponse.json({ ok: true }, { status: 202 })
}

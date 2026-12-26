import { NextResponse } from "next/server"
import { getDecision } from "@/lib/server/events"

const LEGACY: Record<string, string> = { verified: "approved", active: "approved", info_requested: "info_requested", suspended: "suspended" }

/**
 * Staff decisions read back by the public site: is this workspace approved,
 * is this investor verified, was this faculty member accepted, was this address invited as a university admin.
 * POST so emails never travel in a URL.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { key?: string }
  const key = body.key ?? ""
  if (!/^(investor|workspace|faculty|uniadmin):[\w.@+-]{1,120}$/.test(key)) return NextResponse.json({ status: null }, { status: 400 })
  const k = key.toLowerCase()
  // workspace:<id> is the one canonical key; company:<id> is read only for decisions written before it.
  let status = await getDecision(k)
  if (!status && k.startsWith("workspace:")) {
    const legacy = await getDecision(`company:${k.slice(10)}`)
    status = legacy ? (LEGACY[legacy] ?? null) : null
  }
  return NextResponse.json({ status })
}

import { NextResponse } from "next/server"
import { kv, kvConnected } from "@/lib/server/kv"
import { SAUDI_UNIVERSITIES, type SignInUniversity, type UniStatus } from "@/lib/data/saudi-universities"

/*
 * The university registry as sign-in needs it: id, names, status and email
 * domains, with staff changes from the admin applied (the same keys
 * lib/server/admin-actions.ts writes: uniextra, unistatus:<id>,
 * unidomains:<id>). Admins and anything else stay out. Without a store it
 * returns the seed. proxy.ts skips /api/, so every product host reaches it
 * at the same path.
 */

export const dynamic = "force-dynamic"

const STATUSES: UniStatus[] = ["not_on_platform", "invited", "active", "paused"]
const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/

function list(raw: string | null | undefined, seed: string[]): string[] {
  if (!raw) return seed
  try {
    const v = JSON.parse(raw)
    return Array.isArray(v) ? v.map(String) : seed
  } catch {
    return seed
  }
}

function seedList(): SignInUniversity[] {
  return SAUDI_UNIVERSITIES.map((u) => ({ id: u.id, name: u.name, status: u.status, domains: u.domains }))
}

async function load(): Promise<SignInUniversity[]> {
  if (!kvConnected) return seedList()
  const extra: SignInUniversity[] = list(await kv<string>("HGET", "mockhub:decisions", "uniextra"), []).flatMap((s) => {
    try {
      const e = JSON.parse(s) as { id: string; ar: string; en?: string; domain: string }
      const domain = String(e.domain ?? "").toLowerCase()
      if (!e.id || !e.ar || !DOMAIN.test(domain)) return []
      return [{ id: String(e.id).toLowerCase(), name: { ar: e.ar, en: e.en || e.ar }, status: "not_on_platform" as UniStatus, domains: [domain] }]
    } catch {
      return []
    }
  })
  // Same order as the admin's list: staff-added universities first.
  const all = [...extra, ...seedList()]
  const keys = all.flatMap((u) => [`unistatus:${u.id}`, `unidomains:${u.id}`])
  const values = (await kv<(string | null)[]>("HMGET", "mockhub:decisions", ...keys)) ?? []
  return all.map((u, i) => {
    const status = values[i * 2]
    return {
      ...u,
      status: status && (STATUSES as string[]).includes(status) ? (status as UniStatus) : u.status,
      domains: list(values[i * 2 + 1], u.domains).map((d) => d.toLowerCase()).filter((d) => DOMAIN.test(d)),
    }
  })
}

export async function GET() {
  const universities = await load()
  return NextResponse.json(
    { universities },
    // Brief: staff edits show up at sign-in within a minute.
    { headers: { "Cache-Control": "public, max-age=30, s-maxage=30, stale-while-revalidate=60" } },
  )
}

import "server-only"

/*
 * A thin Upstash Redis REST client (Vercel Marketplace, free tier).
 * Works with either variable naming. When nothing is set, callers fall back
 * to seed data and the admin shows a quiet "live data not connected" note.
 */

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN

export const kvConnected = Boolean(URL_ && TOKEN)

export async function kv<T = unknown>(...command: (string | number)[]): Promise<T | null> {
  if (!kvConnected) return null
  try {
    const res = await fetch(URL_!, {
      method: "POST",
      headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
      cache: "no-store",
    })
    if (!res.ok) return null
    const data = (await res.json()) as { result?: T }
    return data.result ?? null
  } catch {
    return null
  }
}

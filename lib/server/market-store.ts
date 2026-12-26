import "server-only"
import { kv } from "@/lib/server/kv"
import { MARKET_PROVIDER_LIST, MARKET_SEED, type MarketProviderId, type MarketRecord, type MarketRow } from "@/lib/data/admin-market"

/*
 * Market data in the store: one summary per provider in mockhub:market, and
 * the latest uploaded rows per provider in mockhub:market:rows:<provider>.
 * Without the store, the seed summaries show.
 */
const SUMMARY = "mockhub:market"

export async function readMarket(): Promise<Record<MarketProviderId, MarketRecord>> {
  const flat = (await kv<string[]>("HGETALL", SUMMARY)) ?? []
  const out = { ...MARKET_SEED }
  for (let i = 0; i < flat.length; i += 2) {
    const id = flat[i] as MarketProviderId
    if (!MARKET_PROVIDER_LIST.some((p) => p.id === id)) continue
    try {
      out[id] = { ...MARKET_SEED[id], ...(JSON.parse(flat[i + 1]) as MarketRecord) }
    } catch {}
  }
  return out
}

export async function writeMarket(id: MarketProviderId, record: MarketRecord) {
  await kv("HSET", SUMMARY, id, JSON.stringify(record))
}

export async function writeMarketRows(id: MarketProviderId, rows: MarketRow[]) {
  await kv("SET", `${SUMMARY}:rows:${id}`, JSON.stringify(rows))
}

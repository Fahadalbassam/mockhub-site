import { t, CITIES, LEVELS, SECTORS } from "./core"
import type { Txt } from "@/lib/i18n"

/*
 * Market and salary data providers (docs/PLATFORM-LOGIC.md: "imported by the
 * admin from providers, CSV upload, sync and refresh"). The store keeps one
 * record per provider; until something is written, these seed figures show.
 */

export type MarketProviderId = "gastat" | "open_data" | "eastern_wages"

export type MarketProvider = {
  id: MarketProviderId
  name: Txt
  method: Txt
  /** Providers with an import feed can be synced; the wage registry arrives as CSV only. */
  syncs: boolean
}

export const MARKET_PROVIDER_LIST: MarketProvider[] = [
  { id: "gastat", name: t("الهيئة العامة للإحصاء", "GASTAT"), method: t("استيراد تلقائي", "Automatic import"), syncs: true },
  { id: "open_data", name: t("منصة البيانات المفتوحة", "Saudi Open Data Portal"), method: t("مزامنة أسبوعية", "Weekly sync"), syncs: true },
  { id: "eastern_wages", name: t("سجل أجور المنطقة الشرقية", "Eastern Province wage registry"), method: t("رفع CSV", "CSV upload"), syncs: false },
]

export type MarketRecord = {
  rows: number
  lastSync?: number
  lastRefresh?: number
  lastUpload?: { at: number; file: string; rows: number; by: string }
}

export const MARKET_SEED: Record<MarketProviderId, MarketRecord> = {
  gastat: { rows: 18240, lastSync: Date.UTC(2026, 11, 1, 6, 0), lastRefresh: Date.UTC(2026, 11, 1, 6, 5) },
  open_data: { rows: 9612, lastSync: Date.UTC(2026, 11, 5, 5, 30), lastRefresh: Date.UTC(2026, 11, 5, 5, 32) },
  eastern_wages: { rows: 4381, lastUpload: { at: Date.UTC(2026, 10, 20, 9, 15), file: "eastern-wages-2026-q3.csv", rows: 4381, by: "data@mockhub.example.com" } },
}

/** One salary row as the calculator and the market indicators read it. */
export type MarketRow = { role: string; sector: string; city: string; level: string; min: number; max: number; year: number }

export const MARKET_COLUMNS = ["role", "sector", "city", "level", "salary_min", "salary_max", "year"] as const
/** Keeps one upload inside the 1 MB server-action body limit. */
export const MARKET_MAX_ROWS = 3000

/** Accepts our ids or the Arabic / English names. */
function idOf(list: Record<string, Txt>, value: string) {
  const v = value.trim().toLowerCase()
  return Object.entries(list).find(([id, n]) => id === v || n.en.toLowerCase() === v || n.ar === value.trim())?.[0]
}

export type RowCheck = { row?: MarketRow; error?: Txt }

/** Checks one CSV record (already split into cells by header). Used on the client for the preview and again on the server. */
export function checkMarketRow(cells: Record<string, string>): RowCheck {
  const role = (cells.role ?? "").trim()
  if (!role || role.length > 80) return { error: t("المسمى فارغ أو طويل جداً", "Role is empty or too long") }
  const sector = idOf(SECTORS, cells.sector ?? "")
  if (!sector) return { error: t("قطاع غير معروف", "Unknown sector") }
  const city = idOf(CITIES, cells.city ?? "")
  if (!city) return { error: t("مدينة غير معروفة", "Unknown city") }
  const level = idOf(LEVELS, cells.level ?? "")
  if (!level) return { error: t("مستوى غير معروف", "Unknown level") }
  const min = Number(String(cells.salary_min ?? "").replace(/[,\s]/g, ""))
  const max = Number(String(cells.salary_max ?? "").replace(/[,\s]/g, ""))
  if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max <= 0) return { error: t("الراتب ليس رقماً", "Salary is not a number") }
  if (min > max) return { error: t("الحد الأدنى أعلى من الأعلى", "Minimum is above maximum") }
  if (max > 200000) return { error: t("راتب شهري غير واقعي", "Unrealistic monthly salary") }
  const year = cells.year?.trim() ? Number(cells.year) : new Date().getFullYear()
  if (!Number.isInteger(year) || year < 2015 || year > 2030) return { error: t("سنة غير صحيحة", "Invalid year") }
  return { row: { role, sector, city, level, min, max, year } }
}

/** A small CSV reader: quoted cells, doubled quotes, commas and new lines inside quotes. */
export function parseCsv(text: string): string[][] {
  const out: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  const src = text.replace(/^﻿/, "")
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++ }
      else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ",") { row.push(cell); cell = "" }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++
      row.push(cell); cell = ""
      if (row.some((c) => c.trim())) out.push(row)
      row = []
    } else cell += ch
  }
  row.push(cell)
  if (row.some((c) => c.trim())) out.push(row)
  return out
}

import { t } from "./core"
import type { Txt } from "@/lib/i18n"
import { VALUE_TIERS } from "./education"

/** Market indicators. Source line shown under every figure. */
export const MARKET_SOURCE = t("المصدر: الهيئة العامة للإحصاء وبيانات المنصة · آخر تحديث 1 ديسمبر 2026", "Source: GASTAT and platform data · last updated 1 Dec 2026")

export const ROLE_SALARIES: { role: Txt; y2024: number; y2025: number; y2026: number }[] = [
  { role: t("مهندس برمجيات", "Software engineer"), y2024: 13800, y2025: 14900, y2026: 15800 },
  { role: t("محلل بيانات", "Data analyst"), y2024: 10200, y2025: 11100, y2026: 11900 },
  { role: t("أمن سيبراني", "Cyber security"), y2024: 16500, y2025: 18200, y2026: 19600 },
  { role: t("مهندس مدني", "Civil engineer"), y2024: 12100, y2025: 12600, y2026: 13000 },
  { role: t("موارد بشرية", "Human resources"), y2024: 8600, y2025: 9000, y2026: 9300 },
  { role: t("تسويق رقمي", "Digital marketing"), y2024: 8100, y2025: 8700, y2026: 9200 },
]

export const SALARY_BY_EXPERIENCE: { years: Txt; salary: number }[] = [
  { years: t("0–1", "0–1"), salary: 7800 },
  { years: t("2–3", "2–3"), salary: 10400 },
  { years: t("4–6", "4–6"), salary: 14200 },
  { years: t("7–10", "7–10"), salary: 19100 },
  { years: t("+10", "10+"), salary: 25600 },
]

export const SALARY_BY_CITY: { city: Txt; salary: number }[] = [
  { city: t("الرياض", "Riyadh"), salary: 14100 },
  { city: t("الظهران", "Dhahran"), salary: 14600 },
  { city: t("الخبر", "Khobar"), salary: 13400 },
  { city: t("جدة", "Jeddah"), salary: 12800 },
  { city: t("الدمام", "Dammam"), salary: 12500 },
  { city: t("الأحساء", "Al-Ahsa"), salary: 10900 },
]

export const DEMANDED_SKILLS: { skill: string; share: number }[] = [
  { skill: "SQL", share: 34 }, { skill: "Python", share: 31 }, { skill: "React", share: 24 },
  { skill: "Power BI", share: 21 }, { skill: "AutoCAD", share: 17 }, { skill: "SAP", share: 15 },
]

export const EMERGING_SKILLS: { skill: Txt; growth: number }[] = [
  { skill: t("الذكاء الاصطناعي التطبيقي", "Applied AI"), growth: 64 },
  { skill: t("الأمن السيبراني للأنظمة الصناعية", "Industrial cyber security"), growth: 48 },
  { skill: t("هندسة الطاقة الشمسية", "Solar engineering"), growth: 41 },
  { skill: t("تحليلات السياحة", "Tourism analytics"), growth: 37 },
  { skill: t("سلاسل الإمداد الرقمية", "Digital supply chains"), growth: 29 },
]

export const SECTOR_SHARE: { sector: Txt; share: number }[] = [
  { sector: t("التقنية", "Technology"), share: 27 },
  { sector: t("الطاقة", "Energy"), share: 19 },
  { sector: t("المالية", "Finance"), share: 15 },
  { sector: t("الصحة", "Healthcare"), share: 13 },
  { sector: t("الخدمات اللوجستية", "Logistics"), share: 11 },
  { sector: t("أخرى", "Other"), share: 15 },
]

/* ---------- Market value calculator ---------- */

export type MvAnswers = {
  field: string
  degree: "diploma" | "bachelor" | "master" | "phd"
  tier: "a" | "b" | "c"
  city: string
  years: number
  certs: number
  /** GPA on its own scale; null means "prefer not to say". */
  gpa: number | null
  gpaScale: 4 | 5
  /** Skills applied on Vision 2030 projects (ids from VISION_SKILLS). */
  vision: string[]
}

export const MV_FIELDS: { id: string; label: Txt; base: number }[] = [
  { id: "software", label: t("تطوير البرمجيات", "Software development"), base: 11500 },
  { id: "data", label: t("تحليل البيانات", "Data analytics"), base: 10200 },
  { id: "security", label: t("الأمن السيبراني", "Cyber security"), base: 13200 },
  { id: "engineering", label: t("الهندسة", "Engineering"), base: 11000 },
  { id: "finance", label: t("المالية والمحاسبة", "Finance and accounting"), base: 9600 },
  { id: "hr", label: t("الموارد البشرية", "Human resources"), base: 8200 },
  { id: "marketing", label: t("التسويق", "Marketing"), base: 8000 },
  { id: "health", label: t("الصحة", "Healthcare"), base: 10400 },
]

const CITY_FACTOR: Record<string, number> = { riyadh: 1.08, dhahran: 1.1, khobar: 1.03, jeddah: 1.0, dammam: 0.98, ahsa: 0.88, makkah: 0.9, madinah: 0.88 }
const DEGREE_FACTOR = { diploma: 0.82, bachelor: 1, master: 1.14, phd: 1.26 }
const TIER_FACTOR = { a: 1.07, b: 1, c: 0.95 }

/** Which Vision 2030 project skills each field's market asks for most. */
export const VISION_FIT: Record<string, string[]> = {
  software: ["cloud", "ai", "smartcity", "cyber", "data"],
  data: ["data", "ai", "cloud", "smartcity"],
  security: ["cyber", "cloud", "smartcity"],
  engineering: ["renewables", "smartcity", "logistics"],
  finance: ["data", "logistics", "tourism"],
  hr: ["data", "tourism"],
  marketing: ["tourism", "data", "ai"],
  health: ["data", "ai", "cloud"],
}

/** Share (0–100) of the field's Vision 2030 project skills this person has applied. */
export function visionMatch(a: Partial<MvAnswers>) {
  const fit = VISION_FIT[a.field ?? ""] ?? ["data", "ai", "cloud"]
  const have = (a.vision ?? []).filter((x) => fit.includes(x)).length
  return Math.min(100, Math.round((have / Math.min(3, fit.length)) * 100))
}

/** GPA as a share of its scale (0–1), or undefined when unknown or withheld. */
export function gpaShare(a: Partial<MvAnswers>) {
  if (a.gpa == null) return undefined
  return Math.min(1, Math.max(0, a.gpa / (a.gpaScale ?? 5)))
}

const MV_KEYS = ["field", "degree", "tier", "city", "years", "certs", "gpa", "vision"] as const

/** Estimate and fair range. Fewer answers → wider range. */
export function marketValue(a: Partial<MvAnswers>) {
  const field = MV_FIELDS.find((f) => f.id === a.field)
  let mid = field?.base ?? 10500
  if (a.degree) mid *= DEGREE_FACTOR[a.degree]
  if (a.tier) mid *= TIER_FACTOR[a.tier]
  if (a.city) mid *= CITY_FACTOR[a.city] ?? 1
  if (a.years !== undefined) mid *= 1 + Math.min(a.years, 15) * 0.065
  if (a.certs !== undefined) mid *= 1 + Math.min(a.certs, 5) * 0.025
  // GPA counts most in the first three years after graduating.
  const g = gpaShare(a)
  if (g !== undefined) mid *= 1 + (g - 0.75) * ((a.years ?? 0) < 3 ? 0.16 : 0.06)
  if (a.vision?.length) mid *= 1 + visionMatch(a) * 0.0006
  const known = MV_KEYS.filter((k) => a[k] !== undefined).length
  const spread = 0.42 - known * 0.045 // 42% wide with nothing, ~6% when everything is known
  const round = (n: number) => Math.round(n / 100) * 100
  return { mid: round(mid), min: round(mid * (1 - spread)), max: round(mid * (1 + spread)), known }
}

/** The five tiers (مبتدئ، تأسيسي، متوسط السوق، متقدم، نخبة), shared with the quick estimate. */
export const MARKET_TIERS: { label: Txt; max: number }[] = VALUE_TIERS.map((x) => ({ label: x.label, max: x.max }))

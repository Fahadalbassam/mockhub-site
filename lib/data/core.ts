import type { Txt } from "@/lib/i18n"

export const t = (ar: string, en: string): Txt => ({ ar, en })

export type CityId = "riyadh" | "jeddah" | "dammam" | "khobar" | "ahsa" | "dhahran" | "makkah" | "madinah"
export const CITIES: Record<CityId, Txt> = {
  riyadh: t("الرياض", "Riyadh"),
  jeddah: t("جدة", "Jeddah"),
  dammam: t("الدمام", "Dammam"),
  khobar: t("الخبر", "Khobar"),
  ahsa: t("الأحساء", "Al-Ahsa"),
  dhahran: t("الظهران", "Dhahran"),
  makkah: t("مكة المكرمة", "Makkah"),
  madinah: t("المدينة المنورة", "Madinah"),
}

export type WorkType = "full" | "part" | "contract" | "remote" | "hybrid" | "coop"
export const WORK_TYPES: Record<WorkType, Txt> = {
  full: t("دوام كامل", "Full-time"),
  part: t("دوام جزئي", "Part-time"),
  contract: t("عقد", "Contract"),
  remote: t("عن بُعد", "Remote"),
  hybrid: t("هجين", "Hybrid"),
  coop: t("تدريب تعاوني", "Co-op"),
}

export type Level = "entry" | "junior" | "mid" | "senior" | "lead" | "exec"
export const LEVELS: Record<Level, Txt> = {
  entry: t("حديث تخرج", "Entry"),
  junior: t("مبتدئ", "Junior"),
  mid: t("متوسط الخبرة", "Mid-level"),
  senior: t("خبير", "Senior"),
  lead: t("قيادي", "Lead"),
  exec: t("تنفيذي", "Executive"),
}

export type SectorId = "tech" | "energy" | "finance" | "health" | "logistics" | "food" | "consulting" | "hr" | "education" | "tourism"
export const SECTORS: Record<SectorId, Txt> = {
  tech: t("التقنية", "Technology"),
  energy: t("الطاقة", "Energy"),
  finance: t("المالية", "Finance"),
  health: t("الصحة", "Healthcare"),
  logistics: t("النقل والخدمات اللوجستية", "Logistics"),
  food: t("الأغذية", "Food"),
  consulting: t("الاستشارات", "Consulting"),
  hr: t("الموارد البشرية", "Human resources"),
  education: t("التعليم", "Education"),
  tourism: t("السياحة", "Tourism"),
}

/** "n days ago" in both languages. */
export function ago(days: number): Txt {
  if (days === 0) return t("اليوم", "Today")
  if (days === 1) return t("أمس", "Yesterday")
  if (days === 2) return t("قبل يومين", "2 days ago")
  if (days < 11) return t(`قبل ${days} أيام`, `${days} days ago`)
  if (days < 30) return t(`قبل ${days} يوماً`, `${days} days ago`)
  const m = Math.round(days / 30)
  return m === 1 ? t("قبل شهر", "A month ago") : t(`قبل ${m} أشهر`, `${m} months ago`)
}

export function initials(name: string) {
  const parts = name.replace(/^(د\.|م\.|أ\.)\s*/, "").split(/\s+/).filter(Boolean)
  return parts.slice(0, 2).map((p) => p.replace(/^ال/, "")[0]).join("")
}

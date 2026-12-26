import { num, type Lang } from "@/lib/i18n"

/**
 * A count with its noun, in correct Arabic agreement.
 * ar: [one, two, few (3–10), many (11+, as tamyiz)]; en: [one, other].
 * Arabic 1 and 2 drop the figure ("مشروع واحد", "مشروعان"); hundreds and thousands
 * take the singular ("100 مشاهدة").
 */
export function countOf(lang: Lang, n: number, ar: [string, string, string, string], en: [string, string]) {
  if (lang !== "ar") return `${num(lang, n)} ${n === 1 ? en[0] : en[1]}`
  if (n === 1) return `${ar[0]} واحد`.replace(/ة واحد$/, "ة واحدة")
  if (n === 2) return ar[1]
  const last = n % 100
  if (last >= 3 && last <= 10) return `${num(lang, n)} ${ar[2]}`
  if (last === 0 || last === 1 || last === 2) return `${num(lang, n)} ${ar[0]}`
  return `${num(lang, n)} ${ar[3]}`
}

/** "6 دقائق قراءة" / "6 min read". */
export function readTime(lang: Lang, minutes: number) {
  return lang === "ar" ? `${countOf(lang, minutes, ["دقيقة", "دقيقتان", "دقائق", "دقيقة"], ["", ""])} قراءة` : `${num(lang, minutes)} min read`
}

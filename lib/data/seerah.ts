import { t } from "./core"
import { PEOPLE } from "./people"
import type { Lang, Txt } from "@/lib/i18n"

/* ---------- The card ---------- */

export const STAND_PRICE = 2400

export type CardShow = "profile" | "cv" | "contact"

export const CARD_SHOWS: { id: CardShow; label: Txt; line: Txt }[] = [
  { id: "profile", label: t("ملفي المهني", "My profile"), line: t("تفتح صفحتك العامة على وظائف موك هب.", "Opens your public page on MockHub Jobs.") },
  { id: "cv", label: t("سيرتي الذاتية", "My CV"), line: t("تفتح آخر نسخة من سيرتك بصيغة PDF.", "Opens the latest version of your CV as a PDF.") },
  { id: "contact", label: t("طريقة التواصل", "How to reach me"), line: t("تحفظ اسمك وبريدك وجوالك في هاتف من لمسها.", "Saves your name, email and mobile to the phone that tapped it.") },
]

/** What the card holder's account keeps about the card (in the browser). */
export type CardState = {
  status: "ordered" | "active" | "off"
  show: CardShow
  orderedAt?: number
  activatedAt?: number
  printName?: string
  city?: string
  /** Taps the holder made with their own phone to check the card. */
  ownTaps?: number[]
  /** When the holder added the card's pass to their phone wallet. */
  inWallet?: number
}

/**
 * Taps that reach a newly activated card, minutes after activation.
 * Only those whose time has come are shown, so history fills in as the card is used.
 */
export const CARD_TAPS: { after: number; who: Txt; where: Txt; via: "stand" | "phone" }[] = [
  { after: 1, who: t("نماء الرقمية", "Namaa Digital"), where: t("معرض الشرقية للتوظيف · جناح B4", "Eastern career fair · Booth B4"), via: "stand" },
  { after: 25, who: t("أفق للطاقة", "Ofoq Energy"), where: t("معرض الشرقية للتوظيف · جناح C2", "Eastern career fair · Booth C2"), via: "stand" },
  { after: 180, who: t("هاتف آيفون", "An iPhone"), where: t("الخبر", "Khobar"), via: "phone" },
  { after: 1440, who: t("مركز التوظيف بجامعة الإمام عبدالرحمن", "IAU careers office"), where: t("يوم المهنة · الدمام", "Careers day · Dammam"), via: "stand" },
  { after: 4320, who: t("هاتف أندرويد", "An Android phone"), where: t("الأحساء", "Al-Ahsa"), via: "phone" },
]

/** People on MockHub Jobs who carry a Seerah card; their public page shows the Seerah mark. */
export const SEERAH_HOLDERS = ["sara.alghamdi", "faisal.almulhim", "reem.alshehri", "lama.aldossary", "hessa.alnaim", "turki.alamri", "yousef.alsubaie"]

/* ---------- Stands ---------- */

export type PlacementKind = "fair" | "campus" | "office"

export const PLACEMENT_KINDS: { id: PlacementKind; label: Txt; line: Txt; placeHint: Txt }[] = [
  { id: "fair", label: t("معرض توظيف", "Career fair"), line: t("جناحك في معرض ليوم أو أكثر", "Your booth at a fair, for a day or more"), placeHint: t("مثال: معرض الشرقية للتوظيف · جناح B4", "e.g. Eastern career fair · Booth B4") },
  { id: "campus", label: t("حرم جامعي", "Campus"), line: t("يوم مهنة أو زيارة لجامعة", "A careers day or a university visit"), placeHint: t("مثال: جامعة الملك فيصل · مبنى الطلاب", "e.g. King Faisal University · Student centre") },
  { id: "office", label: t("مكتب", "Office"), line: t("في الاستقبال طوال الأسبوع", "At reception through the week"), placeHint: t("مثال: الاستقبال · مكتب الخبر", "e.g. Reception · Khobar office") },
]

export type Placement = { kind: PlacementKind; place: Txt | string; from: string; to: string }

export type Stand = {
  id: string
  /** Seeded stands carry both languages; stands ordered here keep what was typed. */
  name: Txt | string
  status: "ordered" | "placed"
  placement: Placement
  orderedAt?: number
}

export type Collected = { id: string; day: string; time: string; name: Txt; headline: Txt; university?: Txt; username?: string }

const FIRST: [string, string][] = [
  ["عبدالرحمن", "Abdulrahman"], ["ريما", "Rima"], ["سلطان", "Sultan"], ["منار", "Manar"], ["بدر", "Badr"], ["غادة", "Ghada"], ["ماجد", "Majed"], ["أروى", "Arwa"],
  ["نايف", "Naif"], ["شهد", "Shahad"], ["حمد", "Hamad"], ["دانة", "Dana"], ["زياد", "Ziyad"], ["رهف", "Rahaf"], ["مشاري", "Mishari"], ["ليان", "Layan"],
]
const FAMILY: [string, string][] = [
  ["العنزي", "Alanazi"], ["المطيري", "Almutairi"], ["الهاجري", "Alhajri"], ["البوعينين", "Albuainain"], ["الجبر", "Aljabr"], ["السبيعي", "Alsubaie"],
  ["العرفج", "Alarfaj"], ["الخالدي", "Alkhalidi"], ["القرني", "Alqarni"], ["الملا", "Almulla"], ["النعيم", "Alnaim"],
]
const HEADLINES: Txt[] = [
  t("خريج علوم الحاسب", "Computer science graduate"), t("طالبة نظم معلومات", "Information systems student"), t("مهندس ميكانيكي", "Mechanical engineer"),
  t("محاسبة حديثة التخرج", "Recently graduated accountant"), t("مطور واجهات خلفية", "Back-end developer"), t("أخصائية تسويق رقمي", "Digital marketing specialist"),
  t("طالب هندسة كيميائية", "Chemical engineering student"), t("محلل أمن معلومات", "Information security analyst"), t("أخصائية موارد بشرية", "HR specialist"),
]
const UNIS: Txt[] = [t("جامعة الإمام عبدالرحمن", "IAU"), t("جامعة الملك فهد", "KFUPM"), t("جامعة الملك فيصل", "KFU"), t("جامعة الملك سعود", "KSU")]

/** Deterministic visitors for a stand's day, starting with real profiles on MockHub Jobs. */
function visitors(stand: string, day: string, count: number, startHour: number, seed: number): Collected[] {
  return Array.from({ length: count }, (_, i) => {
    const minutes = startHour * 60 + Math.round((i * 420) / Math.max(count, 1)) + ((i * 7 + seed) % 9)
    const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
    const person = PEOPLE[(i * 5 + seed) % PEOPLE.length]
    if (i % 4 === 0 && person) return { id: `${stand}-${day}-${i}`, day, time, name: person.name, headline: person.headline, username: person.username }
    const f = FIRST[(i * 3 + seed) % FIRST.length]
    const l = FAMILY[(i * 5 + seed * 2) % FAMILY.length]
    return { id: `${stand}-${day}-${i}`, day, time, name: t(`${f[0]} ${l[0]}`, `${f[1]} ${l[1]}`), headline: HEADLINES[(i + seed) % HEADLINES.length], university: i % 3 === 2 ? undefined : UNIS[(i + seed) % UNIS.length] }
  })
}

const COMPANY_STANDS: Stand[] = [
  { id: "st-fair", name: t("ستاند الجناح B4", "Booth B4 stand"), status: "placed", placement: { kind: "fair", place: t("معرض الشرقية للتوظيف · الظهران إكسبو · جناح B4", "Eastern career fair · Dhahran Expo · Booth B4"), from: "2026-12-06", to: "2026-12-07" } },
  { id: "st-office", name: t("ستاند الاستقبال", "Reception stand"), status: "placed", placement: { kind: "office", place: t("الاستقبال · مكتب الخبر", "Reception · Khobar office"), from: "2026-12-01", to: "2026-12-07" } },
]

const UNIVERSITY_STANDS: Stand[] = [
  { id: "st-careers", name: t("ستاند يوم المهنة", "Careers day stand"), status: "placed", placement: { kind: "campus", place: t("يوم المهنة · مبنى الطلاب", "Careers day · Student centre"), from: "2026-12-02", to: "2026-12-03" } },
  { id: "st-fair-u", name: t("ستاند جناح الجامعة", "University booth stand"), status: "placed", placement: { kind: "fair", place: t("معرض الشرقية للتوظيف · جناح الجامعات A1", "Eastern career fair · Universities booth A1"), from: "2026-12-06", to: "2026-12-07" } },
]

export function seededStands(role: "company" | "university") {
  return role === "company" ? COMPANY_STANDS : UNIVERSITY_STANDS
}

const COLLECTED: Record<string, Collected[]> = {
  "st-fair": [...visitors("st-fair", "2026-12-06", 23, 9, 1), ...visitors("st-fair", "2026-12-07", 17, 9, 4)],
  "st-office": [...visitors("st-office", "2026-12-01", 3, 9, 2), ...visitors("st-office", "2026-12-02", 2, 10, 3), ...visitors("st-office", "2026-12-03", 4, 9, 5), ...visitors("st-office", "2026-12-06", 2, 11, 6), ...visitors("st-office", "2026-12-07", 3, 9, 7)],
  "st-careers": [...visitors("st-careers", "2026-12-02", 31, 9, 8), ...visitors("st-careers", "2026-12-03", 26, 9, 9)],
  "st-fair-u": [...visitors("st-fair-u", "2026-12-06", 19, 9, 10), ...visitors("st-fair-u", "2026-12-07", 14, 9, 11)],
}

/** Profiles a stand collected, oldest day first. Stands ordered here start empty. */
export function collectedFor(stand: string): Collected[] {
  return COLLECTED[stand] ?? []
}

/** Days between two ISO dates, inclusive. */
export function daysOf(p: Placement): string[] {
  const out: string[] = []
  const d = new Date(`${p.from}T00:00:00Z`)
  const end = new Date(`${p.to}T00:00:00Z`)
  while (d <= end && out.length < 60) {
    out.push(d.toISOString().slice(0, 10))
    d.setUTCDate(d.getUTCDate() + 1)
  }
  return out
}

const AR_DAY = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", timeZone: "UTC" })
const EN_DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })

/** "6 ديسمبر" / "6 Dec" from an ISO date. */
export function dayLabel(lang: Lang, iso: string) {
  const d = new Date(`${iso}T00:00:00Z`)
  return (lang === "ar" ? AR_DAY : EN_DAY).format(d)
}

export function rangeLabel(lang: Lang, p: Placement) {
  return p.from === p.to ? dayLabel(lang, p.from) : `${dayLabel(lang, p.from)} – ${dayLabel(lang, p.to)}`
}

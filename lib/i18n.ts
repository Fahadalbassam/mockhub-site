export const LANGS = ["ar", "en"] as const
export type Lang = (typeof LANGS)[number]

/** A piece of copy in both languages. Arabic is the source. */
export type Txt = { ar: string; en: string }

export function isLang(value: unknown): value is Lang {
  return value === "ar" || value === "en"
}

export function asLang(value: unknown): Lang {
  return isLang(value) ? value : "ar"
}

export function dirOf(lang: Lang) {
  return lang === "ar" ? "rtl" : "ltr"
}

/** Pick the text for a language. Accepts plain strings for names that never change. */
export function tx(lang: Lang, text: Txt | string): string {
  return typeof text === "string" ? text : text[lang]
}

const arDigits = new Intl.NumberFormat("ar-SA-u-nu-latn")
const enDigits = new Intl.NumberFormat("en-US")

/** Numbers use Western digits in both languages, as the current MockHub site does. */
export function num(lang: Lang, value: number) {
  return (lang === "ar" ? arDigits : enDigits).format(value)
}

export function sar(lang: Lang, value: number) {
  return lang === "ar" ? `${num(lang, value)} ر.س` : `SAR ${num(lang, value)}`
}

export function sarRange(lang: Lang, min: number, max: number) {
  return lang === "ar"
    ? `${num(lang, min)} – ${num(lang, max)} ر.س`
    : `SAR ${num(lang, min)} – ${num(lang, max)}`
}

export const LANG_COOKIE = "mockhub_lang"

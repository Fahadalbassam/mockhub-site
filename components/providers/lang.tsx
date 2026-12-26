"use client"

import * as React from "react"
import { LANG_COOKIE, type Lang, type Txt, tx } from "@/lib/i18n"
import { sharedCookieDomain } from "@/lib/sites"

const LangContext = React.createContext<Lang>("ar")

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext value={lang}>{children}</LangContext>
}

export function useLang() {
  return React.use(LangContext)
}

/** Translate inside client components. */
export function useT() {
  const lang = useLang()
  return React.useCallback((text: Txt | string) => tx(lang, text), [lang])
}

export function setLangCookie(lang: Lang) {
  const domain = sharedCookieDomain(window.location.host)
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax${domain ? `; domain=${domain}` : ""}`
}

/** Switch language: the page itself is served in the other language on reload. */
export function switchLang(lang: Lang) {
  setLangCookie(lang)
  window.location.reload()
}

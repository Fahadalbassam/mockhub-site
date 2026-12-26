import { sharedCookieDomain } from "@/lib/sites"

/*
 * Moving between MockHub's products (hub, jobs., seerah., incubator.) keeps the
 * same person, theme and language.
 *
 * On the real domain the session, language and theme cookies are set on the
 * parent domain, so every product reads them. On localhost browsers won't
 * share a cookie between jobs.localhost and incubator.localhost, so a link to
 * another product carries them in the URL hash (never sent to a server); the
 * HANDOFF_SCRIPT in <head> writes them on arrival, before the page paints, and
 * removes the hash.
 */

export const THEME_COOKIE = "mockhub_theme"

function rawCookie(name: string) {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return m ? m[1] : undefined
}

/** Only on hosts without a shared cookie domain (localhost). `anchor` (a section id) is kept and scrolled to on arrival. */
export function handoffHash(anchor?: string) {
  if (typeof window === "undefined" || sharedCookieDomain(window.location.host)) return ""
  const a = anchor && !anchor.startsWith("fh=") ? anchor : undefined
  const data = { s: rawCookie("mockhub_session"), l: rawCookie("mockhub_lang"), t: localStorage.getItem("theme") ?? undefined, a }
  if (!data.s && !data.l && !data.t) return ""
  return `#fh=${encodeURIComponent(JSON.stringify(data))}`
}

/** Is this URL another MockHub product (not the page's own host)? */
export function isOtherProduct(href: string) {
  try {
    const u = new URL(href, window.location.href)
    if (u.host === window.location.host) return false
    const root = (h: string) => h.split(":")[0].split(".").slice(-1)[0] === "localhost" ? "localhost" : h.split(":")[0].split(".").slice(-2).join(".")
    return root(u.host) === root(window.location.host) && u.port === window.location.port
  } catch {
    return false
  }
}

/** Go to another product, keeping the person, theme and language. */
export function goToSite(href: string) {
  const [url, anchor] = href.split("#")
  const hash = isOtherProduct(href) ? handoffHash(anchor) : ""
  window.location.assign(hash ? url + hash : href)
}

/** Remembers the theme on the parent domain so every product opens in it. */
export function rememberTheme(theme: string) {
  const domain = sharedCookieDomain(window.location.host)
  document.cookie = `${THEME_COOKIE}=${encodeURIComponent(theme)}; path=/; max-age=31536000; samesite=lax${domain ? `; domain=${domain}` : ""}`
}

/**
 * Runs in <head> before anything paints: applies a hand-off from another
 * product (localhost), or the shared theme cookie (real domain), so the theme
 * never flips while moving between products.
 */
export const HANDOFF_SCRIPT = `try{var h=location.hash;if(h.indexOf("#fh=")===0){var d=JSON.parse(decodeURIComponent(h.slice(4)));if(d.s)document.cookie="mockhub_session="+d.s+"; path=/; max-age=2592000; samesite=lax";if(d.t){localStorage.setItem("theme",d.t);document.cookie="${THEME_COOKIE}="+encodeURIComponent(d.t)+"; path=/; max-age=31536000; samesite=lax"}var a=d.a?String(d.a):"";history.replaceState(null,"",location.pathname+location.search+(a?"#"+a:""));if(a)addEventListener("load",function(){var el=document.getElementById(a);if(el)el.scrollIntoView()});if(d.l&&d.l!==document.documentElement.lang){if(a)sessionStorage.setItem("mockhub:pending-hash",a);document.cookie="mockhub_lang="+d.l+"; path=/; max-age=31536000; samesite=lax";location.reload()}}else{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=([^;]*)/);if(m){var t=decodeURIComponent(m[1]);if(localStorage.getItem("theme")!==t)localStorage.setItem("theme",t)}}}catch(e){}`

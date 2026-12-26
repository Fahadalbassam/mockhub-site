import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/*
 * One app, several products. The host picks the product and a cookie picks
 * the language; both become hidden path segments, so every public page can
 * still be prerendered:  jobs.mockhub.space/jobs?q=x  →  /ar/jobs/jobs?q=x
 *
 * admin.<domain> exists only for allowed IP addresses (ADMIN_ALLOWED_IPS);
 * everyone else gets the normal 404, so the admin stays hidden.
 */

const PRODUCTS = new Set(["jobs", "seerah", "incubator", "admin"])
const PORTALS = ["/me", "/company", "/university", "/supervisor"]
/** The investor space lives on the hub (mockhub.space/investor), not on Jobs. */
const HUB_PORTALS = ["/investor"]
const under = (path: string, bases: string[]) => bases.some((p) => path === p || path.startsWith(p + "/"))

/** A permanent redirect to another product. A plain Response, because NextResponse.redirect turns a
 *  same-root address into a relative one locally (jobs.localhost → localhost would loop). */
function crossSite(location: string) {
  // Locally the hub is plain "localhost", which Next treats as this server's own origin and rewrites
  // even a plain Location header to a relative one; there the browser is forwarded by a tiny page.
  if (new URL(location).hostname === "localhost") {
    const safe = JSON.stringify(location)
    return new Response(`<!doctype html><meta http-equiv="refresh" content="0;url=${location.replace(/"/g, "&quot;")}"><script>location.replace(${safe})</script>`, { status: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } })
  }
  return new Response(null, { status: 308, headers: { Location: location } })
}

function signedInCookie(request: NextRequest) {
  // Any mockhub_session with a value counts (a stale empty host-only copy may come first).
  return request.cookies.getAll("mockhub_session").some((c) => c.value) || /(?:^|;\s*)mockhub_session=[^;\s]/.test(request.headers.get("cookie") ?? "")
}
const LOCAL = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"])

function clientIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim()
  return request.headers.get("x-real-ip")?.trim() ?? ""
}

function adminAllowed(request: NextRequest, host: string) {
  // Open preview until staff sign-in is configured (see lib/server/admin-auth.ts adminPreview).
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD_HASH) return true
  const ip = clientIp(request)
  if (process.env.NODE_ENV === "development" && host.endsWith("localhost") && (!ip || LOCAL.has(ip))) return true
  const list = (process.env.ADMIN_ALLOWED_IPS ?? "").split(",").map((s) => s.trim()).filter(Boolean)
  return list.length > 0 && list.includes(ip)
}

export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase()
  const labels = host.split(".")
  const site = labels.length > 1 && PRODUCTS.has(labels[0]) ? labels[0] : "hub"
  const lang = request.cookies.get("mockhub_lang")?.value === "en" ? "en" : "ar"
  const url = request.nextUrl.clone()
  const path = url.pathname

  if (site === "admin") {
    if (!adminAllowed(request, host)) {
      url.pathname = `/${lang}/hub/404`
      return NextResponse.rewrite(url, { status: 404 })
    }
    url.pathname = `/${lang}/admin${path === "/" ? "" : path}`
    const res = NextResponse.rewrite(url)
    res.headers.set("Cache-Control", "no-store")
    return res
  }

  const fullHost = request.headers.get("host") ?? host
  // Jobs home is the one main page for universities: the hub's /universities moved there.
  if (site === "hub" && (path === "/universities" || path === "/universities/")) {
    return crossSite(`${url.protocol}//jobs.${fullHost}/#universities`)
  }
  // The investor space moved from Jobs to the hub; old Jobs addresses follow it.
  if (site === "jobs" && under(path, HUB_PORTALS)) {
    return crossSite(`${url.protocol}//${fullHost.replace(/^jobs\./, "")}${path}${url.search}`)
  }
  if (site === "hub" && under(path, HUB_PORTALS) && !signedInCookie(request)) {
    const signin = url.clone()
    signin.pathname = "/signin"
    signin.search = `?next=${encodeURIComponent(path)}`
    return NextResponse.redirect(signin)
  }

  if (site === "jobs" && under(path, PORTALS)) {
    const signedIn = signedInCookie(request)
    if (!signedIn) {
      const signin = url.clone()
      signin.pathname = "/signin"
      signin.search = `?next=${encodeURIComponent(path)}`
      return NextResponse.redirect(signin)
    }
  }

  url.pathname = `/${lang}/${site}${path === "/" ? "" : path}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Skip Next internals, API routes and real files (by extension), so
  // usernames with a dot (sara.alghamdi) still reach the app.
  matcher: ["/((?!_next/|api/|.*\\.(?:png|jpe?g|gif|svg|ico|webp|avif|txt|xml|webmanifest|json|js|css|map|woff2?|pdf)$).*)"],
}

export const SITES = ["hub", "jobs", "seerah", "incubator"] as const
export type Site = (typeof SITES)[number]

const PROD_ROOT = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "mockhub.space"
const DEV_ROOT = "localhost:3000"

export function rootDomain() {
  return process.env.NODE_ENV === "development" ? DEV_ROOT : PROD_ROOT
}

function protocol() {
  // A local production build (NEXT_PUBLIC_ROOT_DOMAIN=localhost:3100) stays on http.
  return process.env.NODE_ENV === "development" || rootDomain().includes("localhost") ? "http" : "https"
}

/** Absolute URL to a page on another product of the group. */
export function siteUrl(site: Site, path = "/") {
  const host = site === "hub" ? rootDomain() : `${site}.${rootDomain()}`
  const clean = path.startsWith("/") ? path : `/${path}`
  return `${protocol()}://${host}${clean === "/" ? "" : clean}`
}

/** Which product a host name belongs to. */
export function siteFromHost(host: string): Site {
  const name = host.split(":")[0].toLowerCase()
  const labels = name.split(".")
  if (labels.length > 1) {
    const first = labels[0]
    if (first === "jobs" || first === "seerah" || first === "incubator") return first
  }
  return "hub"
}

/** Cookie domain that every subdomain shares, or undefined on localhost. */
export function sharedCookieDomain(host: string) {
  const name = host.split(":")[0]
  if (name === "localhost" || name.endsWith(".localhost") || /^\d+\.\d+\.\d+\.\d+$/.test(name)) return undefined
  const labels = name.split(".")
  return "." + labels.slice(-2).join(".")
}

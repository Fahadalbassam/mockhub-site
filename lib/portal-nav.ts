"use client"

import { siteFromHost, siteUrl } from "@/lib/sites"
import { portalForRole, portalSite, siteOfPath, type Role } from "@/lib/routes"

/*
 * Sending people to their workspace across products: individuals, companies, universities and
 * faculty work on MockHub Jobs; investors on the hub. Same product → a normal in-app path;
 * another product → its absolute address.
 */

/** Absolute address of a role's workspace (or a page in it), safe to render as a link. */
export function portalUrl(role: Role, path?: string) {
  const portal = portalForRole(role)
  return siteUrl(portalSite(portal), path ?? portal.base)
}

/** The path to navigate to from this page: relative on the same product, absolute otherwise. */
export function hrefFromHere(path: string) {
  const site = siteOfPath(path)
  const here = typeof window === "undefined" ? null : siteFromHost(window.location.host)
  return here === site ? path : siteUrl(site, path)
}

/** True when the address leaves this product (needs a full page load, not router.push). */
export function isOtherProduct(href: string) {
  return /^https?:\/\//.test(href)
}

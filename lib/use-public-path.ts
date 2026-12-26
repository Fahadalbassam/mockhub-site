"use client"

import { usePathname } from "next/navigation"

/**
 * The path as people see it in the address bar. proxy.ts rewrites
 * jobs.<domain>/me to /ar/jobs/me, and while a page is prerendered
 * usePathname reports that internal path; on the client it reports /me.
 * Comparing the raw value made the server and the browser render different
 * HTML (a hydration error), so every path check goes through this.
 */
export function usePublicPath() {
  const path = usePathname() ?? "/"
  return path.replace(/^\/(ar|en)\/(hub|jobs|seerah|incubator|admin)(?=\/|$)/, "") || "/"
}

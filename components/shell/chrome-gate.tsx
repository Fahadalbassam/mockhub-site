"use client"

import { usePublicPath } from "@/lib/use-public-path"

/** Site chrome (top bar, footer) stays out of the full-screen sign-in and the hub's investor space (it has the portal skeleton). */
export function ChromeGate({ children }: { children: React.ReactNode }) {
  const path = usePublicPath()
  if (path === "/signin" || path.startsWith("/signin/")) return null
  if (path === "/investor" || path.startsWith("/investor/") || path === "/welcome") return null
  return <>{children}</>
}

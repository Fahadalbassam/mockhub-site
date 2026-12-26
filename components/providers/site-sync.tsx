"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { handoffHash, isOtherProduct, rememberTheme } from "@/lib/handoff"

/**
 * Keeps one theme across MockHub's products (shared cookie), and on localhost
 * makes every link to another product carry the person, theme and language
 * (see lib/handoff.ts). Renders nothing.
 */
export function SiteSync() {
  const { theme } = useTheme()
  React.useEffect(() => {
    if (theme) rememberTheme(theme)
  }, [theme])

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!a || a.target === "_blank" || !isOtherProduct(a.href)) return
      const [url, anchor] = a.href.split("#")
      const hash = handoffHash(anchor)
      if (!hash) return
      e.preventDefault()
      window.location.assign(url + hash)
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  return null
}

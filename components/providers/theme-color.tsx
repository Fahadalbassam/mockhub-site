"use client"

import * as React from "react"
import { useTheme } from "next-themes"

/* Page background per theme (--paper in app/globals.css; same values as the viewport's themeColor). */
const PAGE = { light: "#FAFAF8", dark: "#191816" } as const

/** The browser bar follows the in-app appearance, not only the system's. Renders nothing. */
export function ThemeColor() {
  const { resolvedTheme } = useTheme()
  React.useEffect(() => {
    if (resolvedTheme !== "light" && resolvedTheme !== "dark") return
    // The layout's two tags (one per system scheme) both take the chosen theme's colour.
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = PAGE[resolvedTheme]
  }, [resolvedTheme])
  return null
}

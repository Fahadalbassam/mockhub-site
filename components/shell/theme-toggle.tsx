"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

type Mode = "light" | "dark"
const noop = () => () => {}

/**
 * Appearance: light ↔ dark (until someone picks, it follows the device). A plain button (no animation library), so
 * every page's top bar stays light; the icon swaps with a short fade.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const tr = useT()
  // Server and first paint show the light icon; the real appearance after hydration.
  const mounted = React.useSyncExternalStore(noop, () => true, () => false)
  const current: Mode = mounted && resolvedTheme === "dark" ? "dark" : "light"
  const next: Mode = current === "dark" ? "light" : "dark"
  const label = { light: { ar: "فاتح", en: "Light" }, dark: { ar: "داكن", en: "Dark" } }
  const Icon = current === "light" ? Sun : Moon
  return (
    <button
      type="button"
      data-slot="theme-toggler-button"
      data-theme={current}
      onClick={() => setTheme(next)}
      aria-label={`${tr({ ar: "تغيير المظهر", en: "Change appearance" })}: ${tr(label[current])}`}
      title={tr(label[current])}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50", className ?? "size-11")}
    >
      <Icon key={current} className="size-5 animate-in fade-in-0 duration-200" aria-hidden />
    </button>
  )
}

"use client"

import * as React from "react"
import type { Txt } from "@/lib/i18n"

const subscribe = (onChange: () => void) => {
  // Re-check every ten minutes, so a tab left open in the afternoon stops saying "good morning".
  const id = window.setInterval(onChange, 10 * 60 * 1000)
  return () => window.clearInterval(id)
}

/**
 * The hour on the reader's own clock. `null` on the server and during hydration,
 * so the first client render matches the server HTML.
 */
export function useHour(): number | null {
  return React.useSyncExternalStore(subscribe, () => new Date().getHours(), () => null)
}

/** صباح الخير before noon, مساء الخير after it; English splits afternoon and evening. */
export function greetingFor(hour: number | null, name: string): Txt {
  if (hour === null) return { ar: `أهلاً، ${name}`, en: `Hello, ${name}` }
  if (hour >= 4 && hour < 12) return { ar: `صباح الخير، ${name}`, en: `Good morning, ${name}` }
  if (hour >= 12 && hour < 17) return { ar: `مساء الخير، ${name}`, en: `Good afternoon, ${name}` }
  return { ar: `مساء الخير، ${name}`, en: `Good evening, ${name}` }
}

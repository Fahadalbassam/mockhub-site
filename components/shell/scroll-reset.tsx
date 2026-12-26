"use client"

import * as React from "react"
import { usePublicPath } from "@/lib/use-public-path"

/**
 * Every new page opens at the very top. Next scrolls the changed segment into
 * view, which on pages with a header above it left the page a little way down
 * (most visible on phones). Back and forward keep the browser's own position,
 * and links to an anchor (#…) still land on it.
 */
export function ScrollReset() {
  const path = usePublicPath()
  const first = React.useRef(true)
  const popped = React.useRef(false)

  React.useEffect(() => {
    const onPop = () => { popped.current = true }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  React.useEffect(() => {
    if (first.current) { first.current = false; return }
    if (popped.current) { popped.current = false; return }
    if (window.location.hash) return
    // After Next's own scroll has run.
    const id = requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }))
    return () => cancelAnimationFrame(id)
  }, [path])

  return null
}

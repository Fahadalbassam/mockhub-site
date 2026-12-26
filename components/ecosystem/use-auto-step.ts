"use client"

import * as React from "react"

/**
 * Steps through n states on a timer while the block is on screen.
 * Stops for good once the person picks a state, and never runs under reduced motion.
 */
export function useAutoStep(n: number, ms: number, start = 0) {
  const [i, setRaw] = React.useState(start)
  const [auto, setAuto] = React.useState(true)
  const [seen, setSeen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  React.useEffect(() => {
    if (!auto || !seen) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = window.setInterval(() => setRaw((k) => (k + 1) % n), ms)
    return () => window.clearInterval(id)
  }, [auto, seen, n, ms])

  const set = React.useCallback((k: number) => {
    setAuto(false)
    setRaw(k)
  }, [])

  return [i, set, ref] as const
}

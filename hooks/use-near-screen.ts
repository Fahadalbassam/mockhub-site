"use client"

import * as React from "react"

/**
 * True once the element comes within `margin` of the screen (and stays true).
 * Used to load heavy parts (charts) only when someone is about to see them,
 * so they stay out of the first load. Plain IntersectionObserver, no Motion.
 */
export function useNearScreen<T extends Element>(margin = "600px 0px") {
  const ref = React.useRef<T>(null)
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el || near) return
    if (!("IntersectionObserver" in window)) return setNear(true)
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin, near])
  return [ref, near] as const
}

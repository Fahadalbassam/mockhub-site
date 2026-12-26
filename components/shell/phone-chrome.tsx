"use client"

import * as React from "react"

/**
 * Screens that take the whole phone screen (an open chat) hide the portal's
 * top bar and bottom navigation while they are open.
 */
const ImmersiveContext = React.createContext<{ immersive: boolean; setImmersive: (on: boolean) => void }>({ immersive: false, setImmersive: () => {} })

export function ImmersiveProvider({ children }: { children: React.ReactNode }) {
  const [immersive, setImmersive] = React.useState(false)
  const value = React.useMemo(() => ({ immersive, setImmersive }), [immersive])
  return <ImmersiveContext value={value}>{children}</ImmersiveContext>
}

export const useIsImmersive = () => React.use(ImmersiveContext).immersive

/** Hide the portal chrome on phones while `on` is true. */
export function useImmersive(on: boolean) {
  const { setImmersive } = React.use(ImmersiveContext)
  React.useEffect(() => {
    setImmersive(on)
    return () => setImmersive(false)
  }, [on, setImmersive])
}

/**
 * Large titles that collapse into the top bar (phones only): returns the text
 * of the page's first `main h1` while it is scrolled out of view, else null.
 * Re-targets when the route changes or the page renders a new h1.
 */
export function useCollapsedTitle(path: string, offset = 64) {
  const [title, setTitle] = React.useState<string | null>(null)
  React.useEffect(() => {
    setTitle(null)
    const phone = window.matchMedia("(max-width: 1023px)")
    const main = document.querySelector("main")
    if (!main) return
    let target: Element | null = null
    let io: IntersectionObserver | null = null
    const watch = () => {
      const h1 = phone.matches ? main.querySelector("h1") : null
      if (h1 === target) return
      io?.disconnect()
      target = h1
      setTitle(null)
      if (!h1) return
      io = new IntersectionObserver(
        ([e]) => {
          // Only once it has gone up past the top bar, not while it is below the fold.
          const gone = !e.isIntersecting && e.boundingClientRect.top < offset
          const text = h1.textContent?.trim()
          setTitle(gone && text ? text : null)
        },
        { rootMargin: `-${offset}px 0px 0px 0px` },
      )
      io.observe(h1)
    }
    watch()
    const mo = new MutationObserver(watch)
    mo.observe(main, { childList: true, subtree: true })
    phone.addEventListener("change", watch)
    return () => {
      mo.disconnect()
      io?.disconnect()
      phone.removeEventListener("change", watch)
    }
  }, [path, offset])
  return title
}

"use client"

import { LazyMotion } from "motion/react"

/*
 * Motion loads only where something animates: each animated component sits in
 * its own MotionScope, so pages without one never download Motion's features.
 * `max` adds drag and layout animations (the applicants board); everything else
 * uses the smaller domAnimation set.
 *
 * `untilUsed` waits for the person's first touch, click, key or pointer over the
 * page before fetching Motion, for parts that only animate in response to
 * someone (a copy button): pages with one no longer pay for Motion on load.
 * Anything inside must look right before Motion arrives (use initial={false}).
 */
const loadAnimation = () => import("@/lib/motion-animation").then((r) => r.default)
const loadMax = () => import("@/lib/motion-features").then((r) => r.default)

let used: Promise<void> | undefined
function firstUse() {
  used ??= new Promise<void>((resolve) => {
    const events = ["pointerover", "pointerdown", "touchstart", "keydown", "focusin"] as const
    const done = () => {
      for (const e of events) window.removeEventListener(e, done, true)
      resolve()
    }
    for (const e of events) window.addEventListener(e, done, { capture: true, passive: true })
  })
  return used
}
const loadAnimationWhenUsed = () => firstUse().then(loadAnimation)

export function MotionScope({ children, max = false, untilUsed = false }: { children: React.ReactNode; max?: boolean; untilUsed?: boolean }) {
  return <LazyMotion features={max ? loadMax : untilUsed ? loadAnimationWhenUsed : loadAnimation}>{children}</LazyMotion>
}

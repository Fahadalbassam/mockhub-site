"use client"

import * as React from "react"

/*
 * Step flows and confirmations: when the step (or the done state) changes, the new content can
 * land above the screen on a phone, because the page keeps its scroll. This brings the card's top
 * back under the sticky top bar (only when it is out of view) and moves focus to the step's
 * heading, so screen readers hear the new step. No smooth scroll under reduced motion.
 */

const STEP_EVENT = "mockhub:step"

function isTyping(el: Element | null) {
  if (!el) return false
  if (el.tagName === "TEXTAREA") return true
  return el.tagName === "INPUT" && !/^(radio|checkbox|button|submit|hidden)$/.test((el as HTMLInputElement).type)
}

/** Bottom edge of whatever sticky/fixed bar covers the top of the screen. */
function topBar() {
  let bottom = 0
  for (const h of document.querySelectorAll("header")) {
    const pos = getComputedStyle(h).position
    if (pos !== "sticky" && pos !== "fixed") continue
    const r = h.getBoundingClientRect()
    if (r.top <= 1 && r.bottom > bottom) bottom = r.bottom
  }
  return bottom
}

/** First match that is actually on the page (flows can keep other steps in the DOM, hidden). */
function firstShown(el: HTMLElement, selector: string) {
  for (const x of el.querySelectorAll<HTMLElement>(selector)) if (x.getClientRects().length) return x
  return null
}

function reveal(el: HTMLElement, keepTyping: boolean) {
  const offset = topBar() + 12
  const top = el.getBoundingClientRect().top
  if (top < offset || top > innerHeight * 0.6) {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: Math.max(0, scrollY + top - offset), behavior: reduce ? "instant" : "smooth" })
  }
  if (keepTyping) {
    const field = firstShown(el, "input:not([type=radio]):not([type=checkbox]):not([type=hidden]), textarea")
    if (field) return field.focus({ preventScroll: true })
  }
  const heading = firstShown(el, "[data-step-heading]") ?? firstShown(el, "h1, h2, h3, legend, [data-slot=questionnaire-title]")
  if (!heading) return
  if (!heading.hasAttribute("tabindex")) {
    heading.tabIndex = -1
    heading.classList.add("outline-none")
  }
  heading.focus({ preventScroll: true })
}

/**
 * Returns a ref for the flow's card. `step` is anything that changes with the step or the done
 * state. With `keepTyping`, a step that opens with a text field keeps the keyboard up when the
 * person was typing (the field gets focus instead of the heading).
 */
export function useStepReveal<T extends HTMLElement = HTMLDivElement>(step: unknown, { keepTyping = false } = {}) {
  const ref = React.useRef<T>(null)
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const typing = isTyping(document.activeElement)
    window.dispatchEvent(new Event(STEP_EVENT))
    const raf = requestAnimationFrame(() => ref.current && reveal(ref.current, keepTyping && typing))
    return () => cancelAnimationFrame(raf)
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}

/** Listen for step changes (the auth band re-checks whether the keyboard is still up). */
export function onStepChange(fn: () => void) {
  window.addEventListener(STEP_EVENT, fn)
  return () => window.removeEventListener(STEP_EVENT, fn)
}

"use client"

import * as React from "react"

const TEXT_INPUT = /^(text|search|email|tel|url|password|number|date|datetime-local|month|time|week)$/

/** Fields that bring up the on-screen keyboard (not checkboxes, radios, buttons, sliders or selects). */
function typesText(el: Element | null): boolean {
  if (!el) return false
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled
  if (el instanceof HTMLInputElement) return TEXT_INPUT.test(el.type || "text") && !el.readOnly && !el.disabled
  return (el as HTMLElement).isContentEditable === true
}

/**
 * True while a touch screen's keyboard is (or is about to be) open.
 * Focus on a text field opens it at once, so nothing pinned to the bottom flashes above
 * the keyboard while it slides up. The visual viewport then confirms it: growing back
 * to full height (keyboard dismissed with the field still focused) closes it, and a
 * shrink without focus (rare) opens it.
 */
export function useKeyboardOpen() {
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    if (!matchMedia("(pointer: coarse)").matches) return
    const vv = window.visualViewport
    let full = vv?.height ?? window.innerHeight
    let width = vv?.width ?? window.innerWidth
    let later: ReturnType<typeof setTimeout> | undefined
    // Only a viewport that shrank and then grew back means the keyboard went away.
    let seenShrunk = false

    const onFocusIn = (e: FocusEvent) => {
      if (!typesText(e.target as Element)) return
      clearTimeout(later)
      // Tapping a field while the keyboard is already down after a dismiss brings it back up.
      setOpen(true)
    }
    // Moving from one field to the next passes through a moment with nothing focused; wait it out.
    const onFocusOut = () => {
      clearTimeout(later)
      later = setTimeout(() => setOpen(typesText(document.activeElement)), 250)
    }
    const onResize = () => {
      if (!vv) return
      if (Math.abs(vv.width - width) > 1) {
        // Rotated: start measuring again.
        width = vv.width
        full = vv.height
        return
      }
      full = Math.max(full, vv.height)
      if (full - vv.height > 140) {
        seenShrunk = true
        setOpen(true)
      } else if (seenShrunk && full - vv.height < 60) {
        seenShrunk = false
        setOpen(false)
      }
    }

    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)
    vv?.addEventListener("resize", onResize)
    if (typesText(document.activeElement)) setOpen(true)
    return () => {
      clearTimeout(later)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
      vv?.removeEventListener("resize", onResize)
    }
  }, [])
  return open
}

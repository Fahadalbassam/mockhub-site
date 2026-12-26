"use client"

import * as React from "react"
import { createPortal } from "react-dom"

/*
 * A row that rides on top of the phone's bottom navigation, inside the same
 * fixed bar (one surface, no gap). BottomNav owns the element; a page fills it
 * with <BottomNavSlot>. Off phones (lg and up) the bar is hidden, so is the row.
 */
let slot: HTMLElement | null = null
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

/** BottomNav's ref for its slot element. */
export function setBottomNavSlot(el: HTMLElement | null) {
  if (slot === el) return
  slot = el
  listeners.forEach((fn) => fn())
}

/** The slot element, or null before it mounts or on pages without a bottom bar. */
export function useBottomNavSlot() {
  return React.useSyncExternalStore(subscribe, () => slot, () => null)
}

/** Renders its children on top of the bottom navigation; `fallback` when there is none. */
export function BottomNavSlot({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const el = useBottomNavSlot()
  return el ? createPortal(children, el) : (fallback ?? null)
}

"use client"

import * as React from "react"

/**
 * Focuses a field on load only with a mouse or trackpad. On phones, focusing on
 * load scrolls the page down to the field and can raise the keyboard.
 */
export function useDesktopFocus<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  React.useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) ref.current?.focus({ preventScroll: true })
  }, [])
  return ref
}

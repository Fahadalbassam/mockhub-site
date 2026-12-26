"use client"

import * as React from "react"

/** True under 640px (Tailwind's sm). False on the server and first paint. */
export function usePhone() {
  const [phone, setPhone] = React.useState(false)
  React.useEffect(() => {
    const mql = window.matchMedia("(max-width: 639px)")
    const on = () => setPhone(mql.matches)
    on()
    mql.addEventListener("change", on)
    return () => mql.removeEventListener("change", on)
  }, [])
  return phone
}

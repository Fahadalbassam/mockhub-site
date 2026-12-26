"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { usePublicPath } from "@/lib/use-public-path"

/*
 * Section links on this product (e.g. «الاستشارات» → /#consulting) always glide to their
 * section, in both languages and from any page:
 * - on the same page: a smooth scroll, and the address gets the #section;
 * - from another page: open the page at the top, then glide down once the section is there.
 * Without this, Next jumped instantly when arriving from another page, and on the same page its
 * own scroll fought the smooth one mid-way. Links to other products are left alone.
 */

const PENDING = "mockhub:pending-hash"

function glide(id: string) {
  const el = document.getElementById(id)
  if (!el) return false
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  history.replaceState(history.state, "", `${location.pathname}${location.search}#${id}`)
  return true
}

export function SmoothHash() {
  const router = useRouter()
  const path = usePublicPath()

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || !url.hash || url.hash.length < 2 || url.hash.startsWith("#fh=")) return
      const id = decodeURIComponent(url.hash.slice(1))
      e.preventDefault()
      if (url.pathname === location.pathname) {
        glide(id)
      } else {
        sessionStorage.setItem(PENDING, id)
        router.push(url.pathname + url.search)
      }
    }
    // Capture phase: runs before Next's <Link> handler, which then sees the click as handled.
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [router])

  // Opened with a #section in the address (a link from another product, or a reload): make sure the
  // page really reaches it. Browsers can restore the old scroll position on reload instead.
  React.useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (!id || id.startsWith("fh=")) return
    const timer = setTimeout(() => {
      const el = document.getElementById(id)
      if (!el) return
      const top = el.getBoundingClientRect().top
      if (top > 160 || top < -40) glide(id)
    }, 1200)
    return () => clearTimeout(timer)
  }, [])

  // Arrived from another page: wait for the section (it may render a moment later), then glide.
  React.useEffect(() => {
    const id = sessionStorage.getItem(PENDING)
    if (!id) return
    sessionStorage.removeItem(PENDING)
    let tries = 0
    let timer: ReturnType<typeof setTimeout>
    const attempt = () => {
      if (glide(id) || ++tries > 40) return
      timer = setTimeout(attempt, 50)
    }
    // After the page has opened at the top (scroll-reset runs on the next frame).
    timer = setTimeout(attempt, 120)
    return () => clearTimeout(timer)
  }, [path])

  return null
}

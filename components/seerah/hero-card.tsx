"use client"

import * as React from "react"
import { useT } from "@/components/providers/lang"
import "./hero-card.css"

/*
 * The MockHub Seerah card in 3D, for the Seerah hero: the white
 * face with the Seerah wordmark, the incubator mark and the tagline, and the
 * dark panel with the sand line and the NFC mark. It's a physical object, so
 * it reads the same (Arabic, right-to-left) on both language versions.
 *
 * Idea after jamipuchi/animated-3d-card (MIT): the card tilts toward the
 * pointer and each layer sits at its own depth. Written here without a library
 * (CSS 3D and one pointer handler), so it adds nothing to other pages. Idles
 * with a slow sway, pauses off screen, stays flat under reduced motion.
 */

const DARK = "#1F1D1A"
const LINE = "#C4B391"

function SeerahWordmark() {
  return (
    <span className="flex items-center gap-2" style={{ color: DARK }}>
      <svg viewBox="8 22 104 76" className="h-[2em] w-auto" aria-hidden>
        <rect x="12" y="28" width="96" height="64" rx="12" fill="none" stroke="currentColor" strokeWidth="7" />
        <circle cx="38" cy="54" r="9" fill="currentColor" />
        <path d="M56 50 H90 M56 64 H80" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <path d="M74 78 L80 84 L92 72" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="flex flex-col items-start leading-none">
        <span className="text-[1.5em] font-semibold">سيرة موك هب</span>
        <span className="mt-[0.3em] text-[0.62em] font-semibold tracking-[0.02em]" dir="ltr">MOCKHUB SEERAH</span>
      </span>
    </span>
  )
}

function IncubatorLockup() {
  return (
    <span className="flex flex-col items-center gap-[0.35em] text-[#1F1D1A]">
      <svg viewBox="0 0 220 110" className="h-[1.9em] w-auto" aria-hidden>
        <circle cx="34" cy="75" r="20" fill="#A29D93" />
        <circle cx="96" cy="67" r="28" fill="#C4B391" />
        <circle cx="174" cy="55" r="40" fill="#1F1D1A" />
      </svg>
      <span className="text-[0.78em] font-semibold leading-none">حاضنة موك هب الرقمية</span>
      <span className="text-[0.46em] font-semibold leading-none tracking-[0.03em]" dir="ltr">MOCKHUB DIGITAL INCUBATOR</span>
    </span>
  )
}

function NfcMark() {
  // The standard contactless symbol: four even arcs, then a quiet label.
  return (
    <span className="flex flex-col items-center gap-[0.35em]" style={{ color: LINE }}>
      <svg viewBox="0 -2 48 40" className="h-[2.4em] w-auto" aria-hidden>
        {[0, 1, 2, 3].map((i) => {
          const r = 5 + i * 6.2
          const h = r * Math.sin(Math.PI / 3.4)
          const x = 4 + i * 6.2
          return <path key={i} d={`M${x} ${18 - h} A${r} ${r} 0 0 1 ${x} ${18 + h}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        })}
      </svg>
      <span className="text-[0.5em] font-semibold tracking-[0.3em] opacity-90" dir="ltr">NFC</span>
    </span>
  )
}

export function SeerahHeroCard({ className }: { className?: string }) {
  const tr = useT()
  const ref = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef(0)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.setAttribute("data-playing", String(e.isIntersecting)), { rootMargin: "100px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--ry", `${(x * 22).toFixed(2)}deg`)
      el.style.setProperty("--rx", `${(-y * 18).toFixed(2)}deg`)
      el.setAttribute("data-hover", "true")
    })
  }
  const onLeave = () => {
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(frame.current)
    el.style.setProperty("--ry", "0deg")
    el.style.setProperty("--rx", "0deg")
    el.removeAttribute("data-hover")
  }

  return (
    <div
      ref={ref}
      className={["hero-card", className].filter(Boolean).join(" ")}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label={tr({ ar: "بطاقة سيرة موك هب: شعار سيرة موك هب وحاضنة موك هب الرقمية، و«خبرتك كلها في بطاقة واحدة»، وعلامة NFC", en: "The MockHub Seerah card: the MockHub Seerah and MockHub Digital Incubator marks, the line \"All your experience on one card\", and the NFC mark" })}
    >
      <div className="hero-card-body">
        <div className="hero-card-face" dir="rtl" aria-hidden>
          {/* the dark panel with its sand line, on the card's right edge */}
          {/* the dark panel: solid, with one smooth curve into the white face */}
          <svg className="hero-card-panel" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M52 0 C 30 28, 66 62, 34 100 L 100 100 L 100 0 Z" fill={DARK} />
            {/* the sand line that follows the curve, a hair off the panel */}
            <path d="M48.6 0 C 26.6 28, 62.6 62, 30.6 100" fill="none" stroke={LINE} strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="hero-card-layer hero-card-l2 absolute bottom-[11%] right-[10%]">
            <NfcMark />
          </div>
          <div className="hero-card-content">
            <div className="hero-card-layer hero-card-l1 self-end"><SeerahWordmark /></div>
            <div className="hero-card-layer hero-card-l1"><IncubatorLockup /></div>
            <div className="hero-card-layer hero-card-l2 flex flex-col items-center text-center font-semibold leading-[1.25]" style={{ color: DARK }}>
              <span className="text-[1.45em]">خبرتك كلها</span>
              <span className="text-[1.45em]">في بطاقة واحدة</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

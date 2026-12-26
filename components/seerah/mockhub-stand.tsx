"use client"

import * as React from "react"
import { useLang } from "@/components/providers/lang"
import "./mockhub-stand.css"

/*
 * The MockHub Stand drawn as an arched plaque with a curved side on a
 * rounded base, the Seerah wordmark, the incubator mark, the tagline and the
 * NFC mark. Flat SVG in our tones (theme variables in mockhub-stand.css).
 * When `animate`, a white Seerah card comes to the NFC mark, the mark pulses
 * and a tick shows the profile opened; pauses off screen, still under reduced
 * motion.
 */
export function MockHubStand({ className, animate = true }: { className?: string; animate?: boolean }) {
  const lang = useLang()
  const ar = lang === "ar"
  const ref = React.useRef<SVGSVGElement>(null)
  React.useEffect(() => {
    const el = ref.current
    if (!el || !animate) return
    const io = new IntersectionObserver(([e]) => el.setAttribute("data-playing", String(e.isIntersecting)), { rootMargin: "100px" })
    io.observe(el)
    return () => io.disconnect()
  }, [animate])
  const font = "var(--font-plex-arabic), var(--font-plex), sans-serif"
  const plaque = "M58 372 V150 A102 102 0 0 1 262 150 V372 Z"
  return (
    <svg
      ref={ref}
      viewBox="0 0 330 420"
      className={["mockhub-stand", className].filter(Boolean).join(" ")}
      data-animate={animate}
      role="img"
      aria-label={ar ? "ستاند موك هب: لوحة مقوسة على قاعدة، عليها شعار سيرة موك هب وعلامة NFC" : "The MockHub Stand: an arched plaque on a base with the MockHub Seerah mark and an NFC mark"}
    >
      {/* depth: the plaque's back, and the curved side */}
      <path d={plaque} transform="translate(16 -4)" fill="var(--fs-side)" />
      <path d="M262 150 C 300 210, 250 290, 278 368 L 262 372 Z" fill="var(--fs-side-2)" />
      {/* base */}
      <rect x="36" y="364" width="262" height="34" rx="17" fill="var(--fs-base)" />
      <rect x="36" y="364" width="262" height="5" rx="2.5" fill="var(--fs-trim)" />
      {/* face */}
      <path d={plaque} fill="var(--fs-face)" stroke="var(--fs-trim)" strokeWidth="3" />
      <g fontFamily={font} textAnchor="middle" fill="var(--fs-ink)">
        {/* Seerah wordmark */}
        <g transform="translate(194 91) scale(0.28)" fill="none" stroke="var(--fs-ink)">
          <rect x="12" y="28" width="96" height="64" rx="12" strokeWidth="8" />
          <circle cx="38" cy="54" r="9" fill="var(--fs-ink)" stroke="none" />
          <path d="M56 50 H90 M56 64 H80" strokeWidth="7" strokeLinecap="round" />
          <path d="M74 78 L80 84 L92 72" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <text x="144" y="114" fontSize="16.5" fontWeight="600">سيرة موك هب</text>
        <text x="144" y="130" fontSize="8" letterSpacing="1.1" fontFamily="var(--font-plex), sans-serif">MOCKHUB SEERAH</text>
        <rect x="94" y="144" width="132" height="2" fill="var(--fs-trim)" />
        {/* incubator mark */}
        <g transform="translate(138 154) scale(0.2)">
          <circle cx="34" cy="75" r="20" fill="#A29D93" />
          <circle cx="96" cy="67" r="28" fill="#C4B391" />
          <circle cx="174" cy="55" r="40" fill="#1F1D1A" />
        </g>
        <text x="160" y="194" fontSize="9.5" fontWeight="600">حاضنة موك هب الرقمية</text>
        <text x="160" y="205" fontSize="6" letterSpacing="0.6" fontFamily="var(--font-plex), sans-serif">MOCKHUB DIGITAL INCUBATOR</text>
        {/* tagline */}
        <text x="160" y="234" fontSize="14" fontWeight="600">خبرتك كلها</text>
        <text x="160" y="254" fontSize="14" fontWeight="600">في بطاقة واحدة</text>
        <rect x="104" y="268" width="112" height="2" fill="var(--fs-trim)" />
        <text x="160" y="288" fontSize="10.5" fill="var(--fs-label)">لمسة واحدة</text>
        <text x="160" y="302" fontSize="10.5" fill="var(--fs-label)">لتبادل المستندات</text>
      </g>
      {/* NFC mark */}
      <g className="fs-nfc">
        <circle className="fs-ring" cx="160" cy="330" r="21" fill="none" stroke="var(--fs-trim)" strokeWidth="2" />
        <circle className="fs-ring fs-ring-2" cx="160" cy="330" r="21" fill="none" stroke="var(--fs-trim)" strokeWidth="2" />
        <circle cx="160" cy="330" r="19" fill="none" stroke="var(--fs-label)" strokeWidth="2.5" />
        <path d="M156 323 a8 8 0 0 1 0 14 M161 319 a13 13 0 0 1 0 22 M166 315 a18 18 0 0 1 0 30" fill="none" stroke="var(--fs-label)" strokeWidth="2.2" strokeLinecap="round" transform="translate(-6 0)" />
        <text x="160" y="360" fontSize="7.5" fontWeight="600" textAnchor="middle" fill="var(--fs-label)" fontFamily="var(--font-plex), sans-serif">NFC</text>
      </g>
      {animate && (
        <>
          {/* the white Seerah card coming to the NFC mark */}
          <g className="fs-card">
            <rect x="196" y="300" width="74" height="47" rx="7" fill="#FBF9F5" stroke="#CFC4B0" strokeWidth="1.5" />
            <rect x="204" y="308" width="16" height="11" rx="2.5" fill="none" stroke="#1F1D1A" strokeWidth="1.8" />
            <path d="M206 330 H246 M206 337 H232" stroke="#8C877D" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* the profile opened */}
          <g className="fs-done">
            <circle cx="214" cy="306" r="11" fill="var(--fs-ok)" />
            <path d="M209 306 l3.5 3.5 l6.5 -7" fill="none" stroke="#FBF9F5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </>
      )}
    </svg>
  )
}

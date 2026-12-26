"use client"

import { RihlatiMark } from "@/components/brand/logos"
import { useLang, useT } from "@/components/providers/lang"
import { VENTURES } from "@/lib/data/incubator"
import "./incubator-cells.css"

/*
 * Incubator scene (docs/design/canvas/SignInC): the hexagon grid drawn as real
 * cells, the incubator trio as three real cells on the centre line with the
 * name under it, and six cells that take turns flipping (scaleX) to a face
 * from the incubator's own portfolio, plus one "شركتك القادمة؟". Only the
 * portfolio in lib/data/incubator.ts, never outside companies. Colours are
 * theme variables (incubator-cells.css); light mode inverts the flipped faces.
 */

export const INCUBATOR_CELLS_RATIO = 600 / 640
/** Phone band: the trio with a few flipping cells around it. */
export const INCUBATOR_CELLS_BAND_RATIO = 390 / 250
/** 56px keyboard strip: the trio. */
export const INCUBATOR_CELLS_STRIP_RATIO = 280 / 40
/** Phone hero: the trio and its name in the middle at a readable cell size, flips all around it. */
const VIEWBOX = { full: "0 0 600 640", band: "105 230 390 250", strip: "160 340 280 40", phone: "60 170 480 400" }
/** Hero field: a wider grid around the same trio, drawn at 1:1 (cells 56px, as in the footer). */
export const INCUBATOR_FIELD = { width: 1200, height: 960 }
const FIELD_VIEWBOX = "-300 -120 1200 960"

const W = 28 // half cell width (56 wide, 60 column step)

function cell(cx: number, top: number) {
  return {
    left: `${cx},${top} ${cx - W},${top + 16} ${cx - W},${top + 60} ${cx},${top + 76}`,
    right: `${cx},${top} ${cx + W},${top + 16} ${cx + W},${top + 60} ${cx},${top + 76}`,
  }
}

/** Grid geometry: column step 60, row step 64, odd rows shifted half a column. */
const CELLS: { cx: number; top: number }[] = []
for (let r = -1; r <= 10; r++) {
  const top = 2 + r * 64
  const odd = Math.abs(r) % 2 === 1
  for (let c = -4; c <= 14; c++) CELLS.push({ cx: (odd ? 0 : 30) + c * 60, top })
}
/** The field's grid reaches past every edge of its wider viewBox. */
const FIELD_CELLS: { cx: number; top: number }[] = []
for (let r = -4; r <= 14; r++) {
  const top = 2 + r * 64
  const odd = Math.abs(r) % 2 === 1
  for (let c = -6; c <= 16; c++) FIELD_CELLS.push({ cx: (odd ? 0 : 30) + c * 60, top })
}

const TRIO = [
  { cx: 240, l: "#D8C9AE", r: "#C4B391" },
  { cx: 300, l: "#B3AEA4", r: "#A29D93" },
  { cx: 360, l: "#8C877D", r: "#787369" },
]

const byId = (id: string) => VENTURES.find((v) => v.id === id)!

/** Six flipping cells, away from the trio and the name, staggered on a 13.2s loop. */
const FLIPS: { cx: number; top: number; delay: number; venture?: string }[] = [
  { cx: 90, top: 2, delay: 0, venture: "rayy" },
  { cx: 540, top: 66, delay: 2.2, venture: "rihlati" },
  { cx: 210, top: 130, delay: 4.4, venture: "mirsal" },
  { cx: 480, top: 194, delay: 6.6, venture: "daleel" },
  { cx: 60, top: 322, delay: 8.8, venture: "rayy" },
  { cx: 510, top: 386, delay: 3.3 },
]
/** More flips out in the wider field, so the cells feel spread across it. */
const FIELD_FLIPS: typeof FLIPS = [
  ...FLIPS,
  { cx: -150, top: 130, delay: 1.1, venture: "mirsal" },
  { cx: 690, top: 258, delay: 5.5, venture: "daleel" },
  { cx: -90, top: 514, delay: 7.7, venture: "rihlati" },
  { cx: 660, top: 578, delay: 9.9 },
  { cx: 30, top: -126, delay: 11, venture: "daleel" },
]

/** The phone hero's flips: every one inside its view, spread around the trio. */
const PHONE_FLIPS: typeof FLIPS = [
  { cx: 180, top: 194, delay: 0, venture: "rayy" },
  { cx: 480, top: 194, delay: 6.6, venture: "daleel" },
  { cx: 90, top: 258, delay: 2.2, venture: "mirsal" },
  { cx: 480, top: 322, delay: 4.4, venture: "rihlati" },
  { cx: 120, top: 322, delay: 8.8, venture: "daleel" },
  { cx: 150, top: 450, delay: 10.4, venture: "rayy" },
  { cx: 450, top: 450, delay: 3.3 },
]

/** crop: "band" (phones), "strip" (keyboard open) or "phone" (the phone hero). still: the cells don't flip. field: the hero's wider grid. */
export function IncubatorCellsScene({ className, showName = true, crop, still = false, field = false }: { className?: string; showName?: boolean; crop?: "band" | "strip" | "phone"; still?: boolean; field?: boolean }) {
  const lang = useLang()
  const tr = useT()
  const font = "var(--font-plex-arabic), var(--font-plex), sans-serif"
  return (
    <svg viewBox={field ? FIELD_VIEWBOX : VIEWBOX[crop ?? "full"]} preserveAspectRatio={crop ? "xMidYMid meet" : "xMidYMid slice"} className={["incubator-cells", className].filter(Boolean).join(" ")} data-still={still} style={crop === "phone" ? { overflow: "visible" } : undefined} aria-hidden>
      {(field ? FIELD_CELLS : CELLS).map(({ cx, top }) => {
        const p = cell(cx, top)
        return (
          <g key={`${cx}-${top}`}>
            <polygon points={p.left} fill="var(--ic-face-l)" />
            <polygon points={p.right} fill="var(--ic-face-r)" />
          </g>
        )
      })}
      {TRIO.map((t) => {
        const p = cell(t.cx, 322)
        return (
          <g key={t.cx}>
            <polygon points={p.left} fill={t.l} />
            <polygon points={p.right} fill={t.r} />
          </g>
        )
      })}
      {/* In English the field sits on the other side of the copy, so its flips mirror (the grid is symmetric about the trio). */}
      {(field ? FIELD_FLIPS.map((f) => (lang === "en" ? { ...f, cx: 600 - f.cx } : f)) : crop === "phone" ? PHONE_FLIPS : FLIPS).map((f) => {
        const p = cell(f.cx, f.top)
        const v = f.venture ? byId(f.venture) : undefined
        const name = v ? v.name[lang] : ""
        return (
          <g key={`${f.cx}-${f.top}`}>
            <g className="fr" style={{ animationDelay: `${f.delay}s` }}>
              <polygon points={p.left} fill="var(--ic-face-l)" />
              <polygon points={p.right} fill="var(--ic-face-r)" />
            </g>
            <g className="bk" style={{ animationDelay: `${f.delay}s` }}>
              <polygon points={p.left} fill="var(--ic-back-l)" />
              <polygon points={p.right} fill="var(--ic-back-r)" />
              {v?.id === "rihlati" ? (
                <g transform={`translate(${f.cx - 15} ${f.top + 18}) scale(0.25)`} style={{ color: "var(--ic-back-text)" }}>
                  <RihlatiMark width={120} height={120} />
                </g>
              ) : v ? (
                <text x={f.cx} y={f.top + 42} textAnchor="middle" fontSize="24" fontWeight="600" fill="var(--ic-back-text)" fontFamily={font}>
                  {name.replace(/[ً-ْ]/g, "").slice(0, 1)}
                </text>
              ) : (
                <>
                  <text x={f.cx} y={f.top + 34} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ic-back-text)" fontFamily={font}>
                    {tr({ ar: "شركتك", en: "Your" })}
                  </text>
                  <text x={f.cx} y={f.top + 50} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--ic-back-text)" fontFamily={font}>
                    {tr({ ar: "القادمة؟", en: "company?" })}
                  </text>
                </>
              )}
              {v && (
                <text x={f.cx} y={f.top + 64} textAnchor="middle" fontSize="9.5" fontWeight="500" fill="var(--ic-back-label)" fontFamily={font}>
                  {name}
                </text>
              )}
            </g>
          </g>
        )
      })}
      {showName && crop !== "strip" && (
        <g fontFamily={font} textAnchor="middle">
          <text x={300} y={438} fontSize="22" fontWeight="600" fill="var(--ic-name)">حاضنة موك هب الرقمية</text>
          <text x={300} y={458} fontSize="11" fontWeight="600" fill="var(--ic-label)" letterSpacing="1.3" direction="ltr">MOCKHUB DIGITAL INCUBATOR</text>
        </g>
      )}
    </svg>
  )
}

"use client"

import * as React from "react"
import "./seerah-stand.css"

/*
 * Seerah scene (docs/design/canvas/SignInSeerah): the MockHub Stand with the
 * Seerah card hovering above it. On a 6s eased loop the card slows as it
 * lands and the Stand's screen fades up with a MockHub Jobs profile.
 * translate3d and opacity only. The Stand belongs to Seerah. Wrap in SceneFrame.
 */

export const SEERAH_STAND_RATIO = 600 / 640
export const SEERAH_STAND_HERO_RATIO = 1
/** Phone band: the Stand with the card. */
export const SEERAH_STAND_BAND_RATIO = 480 / 308
/** 56px keyboard strip: the card. */
export const SEERAH_STAND_STRIP_RATIO = 210 / 30
const VIEWBOX = { full: "0 0 600 640", hero: "60 90 480 480", band: "60 110 480 308", strip: "196 126 210 30" }

const ART = "<polygon points=\"300.0,290.0 525.2,420.0 300.0,550.0 74.8,420.0\" fill=\"var(--st-e4dccd)\"/><polygon points=\"74.8,432.0 300.0,562.0 300.0,550.0 74.8,420.0\" fill=\"var(--st-cfc4b0)\"/><polygon points=\"525.2,432.0 300.0,562.0 300.0,550.0 525.2,420.0\" fill=\"var(--st-d8cdb9)\"/><path d=\"M337.5 311.7L112.3 441.7M262.5 311.7L487.7 441.7M375.1 333.3L149.9 463.3M224.9 333.3L450.1 463.3M412.6 355.0L187.4 485.0M187.4 355.0L412.6 485.0M450.1 376.7L224.9 506.7M149.9 376.7L375.1 506.7M487.7 398.3L262.5 528.3M112.3 398.3L337.5 528.3\" fill=\"none\" stroke=\"var(--st-tile)\" stroke-width=\"1.2\"/><polygon points=\"300,380 346,406.6 415.3,446.6 346,486.6 300,460 230.7,420\" fill=\"var(--st-shadow)\"/><polygon points=\"300.0,362.0 369.3,402.0 300.0,442.0 230.7,402.0\" fill=\"var(--st-d8cdb9)\"/><polygon points=\"230.7,420.0 300.0,460.0 300.0,442.0 230.7,402.0\" fill=\"var(--st-8c877d)\"/><polygon points=\"369.3,420.0 300.0,460.0 300.0,442.0 369.3,402.0\" fill=\"var(--st-a29d93)\"/><polygon points=\"300.0,237.0 326.0,252.0 300.0,267.0 274.0,252.0\" fill=\"var(--st-4a463f)\"/><polygon points=\"274.0,402.0 300.0,417.0 300.0,267.0 274.0,252.0\" fill=\"var(--st-3a3631)\"/><polygon points=\"326.0,402.0 300.0,417.0 300.0,267.0 326.0,252.0\" fill=\"var(--st-1f1d1a)\"/><path d=\"M274 336 L300 351 L326 336 M313 263 V403\" fill=\"none\" stroke=\"var(--st-seam)\" stroke-width=\"1.6\"/><polygon points=\"204.7,252.0 308.7,312.0 308.7,300.0 204.7,240.0\" fill=\"var(--st-3a3631)\"/><polygon points=\"377.9,232.0 308.7,312.0 308.7,300.0 377.9,220.0\" fill=\"var(--st-14120f)\"/><polygon points=\"274.0,160.0 377.9,220.0 308.7,300.0 204.7,240.0\" fill=\"var(--st-3a3631)\"/><ellipse class=\"glow\" cx=\"262\" cy=\"268.6\" rx=\"3.4\" ry=\"2.2\" fill=\"var(--st-5b8a66)\"/><polygon points=\"275.8,169.5 365.8,221.5 306.9,289.5 216.9,237.5\" fill=\"var(--st-screen)\"/><polygon points=\"275.8,169.5 365.8,221.5 306.9,289.5 216.9,237.5\" fill=\"none\" stroke=\"var(--st-bezel)\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><g transform=\"matrix(0.866 0.5 -0.655 0.756 291.4 229.5)\" fill=\"none\" stroke=\"var(--st-ripple)\"><circle class=\"ripple ripple-1\" r=\"22\" stroke-width=\"2.6\"/><circle class=\"ripple ripple-2\" r=\"32\" stroke-width=\"2.2\"/><circle class=\"ripple ripple-3\" r=\"42\" stroke-width=\"1.8\"/></g><circle class=\"glow\" cx=\"276.1\" cy=\"200.3\" r=\"11\" fill=\"var(--st-glow)\"/><path d=\"M299.4 207.7 L342.7 232.6\" fill=\"none\" stroke=\"var(--st-glow-2)\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"glow\"/><path d=\"M290.0 218.5 L319.7 235.7\" fill=\"none\" stroke=\"var(--st-glow-2)\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"glow\"/><path d=\"M248.4 229.2 L248.5 241.5 L278.9 234.5\" fill=\"none\" stroke=\"var(--st-5b8a66)\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"glow\"/><g class=\"card\"><polygon points=\"284.4,130.0 358.9,173.0 312.1,200.0 237.6,157.0\" fill=\"var(--st-card-top)\" stroke=\"var(--st-card-top)\" stroke-width=\"3\" stroke-linejoin=\"round\"/><polygon points=\"237.6,161.0 312.1,204.0 312.1,200.0 237.6,157.0\" fill=\"var(--st-card-l)\" stroke=\"var(--st-card-l)\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><polygon points=\"358.9,177.0 312.1,204.0 312.1,200.0 358.9,173.0\" fill=\"var(--st-card-r)\" stroke=\"var(--st-card-r)\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"287.0\" cy=\"146.5\" r=\"6\" fill=\"var(--st-card-mark)\"/><path class=\"card-line\" d=\"M304.3 156.5 L334.6 174.0\" fill=\"none\" stroke=\"var(--st-card-mark)\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M291.3 164.0 L313.0 176.5\" fill=\"none\" stroke=\"var(--st-card-mark-2)\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M298.3 180.0 L298.3 186.0 L319.1 186.0\" fill=\"none\" stroke=\"var(--st-5b8a66)\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><g transform=\"matrix(0.866 0.5 -0.866 0.5 284.4 130)\"><rect x=\"8\" y=\"28\" width=\"12\" height=\"9\" rx=\"2\" fill=\"var(--st-chip)\"/><path d=\"M14 28V37M8 32.5H20\" stroke=\"var(--st-card-top)\" stroke-width=\"0.9\"/><path d=\"M76 6.5a4 4 0 0 1 0 6M79.5 4.5a7 7 0 0 1 0 10\" fill=\"none\" stroke=\"var(--st-card-mark-2)\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></g></g>"

function escape(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)
}

/**
 * progress: onboarding steps finished; from 4 the person's name appears on the card.
 * variant "hero" crops to the Stand and card for the Seerah home.
 */
export function SeerahStandScene({
  progress = 0,
  name,
  variant = "panel",
  className,
  crop,
  still = false,
  playKey,
}: {
  progress?: number
  name?: string
  variant?: "panel" | "hero"
  className?: string
  /** "band" (phones) or "strip" (keyboard open). */
  crop?: "band" | "strip"
  /** No always-running loop (phones): the card rests on the Stand with the screen lit. */
  still?: boolean
  /** Change it to play one tap: the card lands and the screen lights. */
  playKey?: number
}) {
  const [tapping, setTapping] = React.useState(false)
  const first = React.useRef(playKey)
  React.useEffect(() => {
    if (playKey === undefined || playKey === first.current) return
    setTapping(false)
    const raf = requestAnimationFrame(() => setTapping(true))
    return () => cancelAnimationFrame(raf)
  }, [playKey])
  const named = progress >= 4 && !!name
  // The name sits on the card's top face, following its isometric angle.
  const nameSvg = name
    ? `<g class="card"><text class="card-name" transform="matrix(0.866 0.5 -0.866 0.5 301 154)" font-size="11" font-weight="600" fill="var(--st-card-mark)" font-family="var(--font-plex-arabic), var(--font-plex), sans-serif">${escape(name)}</text></g>`
    : ""
  return (
    <svg
      viewBox={VIEWBOX[crop ?? (variant === "hero" ? "hero" : "full")]}
      preserveAspectRatio="xMidYMid meet"
      className={["seerah-stand", className].filter(Boolean).join(" ")}
      data-named={named}
      data-still={still}
      data-tapping={tapping}
      onAnimationEnd={(e) => {
        if (e.animationName === "st-tap-once") setTapping(false)
      }}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: ART + nameSvg }}
    />
  )
}

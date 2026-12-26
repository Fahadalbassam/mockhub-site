"use client"

import * as React from "react"
import { SceneFrame } from "@/components/scenes/scene-frame"
import { useT } from "@/components/providers/lang"
import "./towers.css"

/*
 * MockHub towers (boards SignInB, HubTowers, MobileHub). One tall hexagonal
 * prism per product, rising from below the bottom edge; logo and name painted
 * on the right face with a short dark extrusion; windows skewed to the faces,
 * a few lit. Pale towers without logos give depth (not on phones).
 * Clouds are buttons: pressing one makes every cloud rain for 5s while the
 * city steps back and one wide umbrella opens, on one eased timeline.
 */

export type Product = "jobs" | "seerah" | "rihlati" | "incubator"
type Tone = "ink" | "sand" | "stone"
type Tower = { product: Product; cx: number; hw: number; top: number; tone: Tone }
type Pale = { cx: number; hw: number; top: number }
type Cloud = { x: number; y: number; s: number; alt?: boolean }

const SLOPE = 0.42 // tan(22.78°), the board's face angle
const SKEW = 22.78
const H = 900

const NAMES: Record<Product, { ar: string; en: string }> = {
  jobs: { ar: "الوظائف", en: "Jobs" },
  seerah: { ar: "سيرة", en: "Seerah" },
  rihlati: { ar: "رحلاتي", en: "Rihlati" },
  incubator: { ar: "الحاضنة", en: "Incubator" },
}

const LAYOUTS: Record<"hub" | "panel", { w: number; towers: Tower[]; pale: Pale[]; clouds: Cloud[]; crops: { band: string; strip: string } }> = {
  // HubTowers: the left 780px of the hero (mirrored by the page in English).
  hub: {
    w: 780,
    pale: [
      { cx: 210, hw: 70, top: 330 },
      { cx: 400, hw: 64, top: 180 },
      { cx: 590, hw: 72, top: 260 },
      { cx: 40, hw: 60, top: 380 },
    ],
    towers: [
      { product: "seerah", cx: 115, hw: 84, top: 470, tone: "sand" },
      { product: "incubator", cx: 485, hw: 100, top: 300, tone: "ink" },
      { product: "rihlati", cx: 665, hw: 84, top: 450, tone: "stone" },
      { product: "jobs", cx: 295, hw: 100, top: 210, tone: "ink" },
    ],
    clouds: [
      { x: 60, y: 90, s: 1 },
      { x: 520, y: 150, s: 0.8 },
      { x: 300, y: 40, s: 0.6, alt: true },
    ],
    crops: { band: "0 20 780 560", strip: "20 200 760 109" },
  },
  // SignInB as a side panel: the four towers together.
  panel: {
    w: 600,
    pale: [
      { cx: 60, hw: 60, top: 420 },
      { cx: 545, hw: 60, top: 380 },
    ],
    towers: [
      { product: "seerah", cx: 230, hw: 70, top: 460, tone: "sand" },
      { product: "rihlati", cx: 370, hw: 70, top: 420, tone: "stone" },
      { product: "jobs", cx: 90, hw: 76, top: 300, tone: "ink" },
      { product: "incubator", cx: 510, hw: 76, top: 280, tone: "ink" },
    ],
    clouds: [
      { x: 30, y: 90, s: 0.9 },
      { x: 380, y: 140, s: 0.7 },
      { x: 220, y: 40, s: 0.55, alt: true },
    ],
    crops: { band: "0 50 600 410", strip: "0 262 600 86" },
  },
}

const DROP_LEN = [14, 22, 11, 18, 26, 13, 20, 16, 24, 12]

const CLOUD = "M0 40 H170 C190 40 196 14 172 10 C168 -8 140 -12 128 2 C118 -18 82 -16 76 6 C58 -2 38 8 42 22 C18 18 0 26 0 40 Z"

/** The placeholder marks (components/brand/logos.tsx), drawn in one colour for the painted sign. */
function Mark({ product, color, trio }: { product: Product; color: string; trio?: boolean }) {
  switch (product) {
    case "jobs":
      return (
        <g transform="translate(8 0) scale(0.6)">
          <path d="M18 94 H46 V66 H74 V38 H102" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
    case "seerah":
      return (
        <g transform="translate(8 0) scale(0.6)">
          <rect x="12" y="28" width="96" height="64" rx="12" fill="none" stroke={color} strokeWidth="8" />
          <circle cx="38" cy="54" r="9" fill={color} />
          <path d="M56 50 H90 M56 64 H80" stroke={color} strokeWidth="7" strokeLinecap="round" />
          <path d="M74 78 L80 84 L92 72" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )
    case "rihlati":
      return (
        <g transform="translate(8 0) scale(0.6)">
          <path d="M46 30 V18 H74 V30" fill="none" stroke={color} strokeWidth="7" strokeLinejoin="round" />
          <rect x="24" y="30" width="72" height="68" rx="12" fill="none" stroke={color} strokeWidth="7" />
          <path d="M44 36 V92 M76 36 V92" stroke={color} strokeWidth="6" strokeLinecap="round" />
        </g>
      )
    case "incubator": {
      // The three circles keep their own tones; the extrusion copies are one dark colour.
      const f = (c: string) => (trio ? c : color)
      return (
        <g transform="translate(-2 22) scale(0.42)">
          <circle cx="34" cy="75" r="20" fill={f("#D8C9AE")} />
          <circle cx="96" cy="67" r="28" fill={f("#B3AEA4")} />
          <circle cx="174" cy="55" r="40" fill={f("#F5F2EC")} />
        </g>
      )
    }
  }
}

function Sign({ product, tone, name }: { product: Product; tone: Tone; name: string }) {
  const ext = `var(--tw2-${tone}-ext)`
  const top = `var(--tw2-${tone}-sign)`
  const layer = (color: string, trio: boolean) => (
    <>
      <Mark product={product} color={color} trio={trio} />
      <text x="44" y="100" textAnchor="middle" fontSize="16" fontWeight="600" fill={color} fontFamily="var(--font-plex-arabic), sans-serif">{name}</text>
    </>
  )
  return (
    <>
      {[5, 4, 3, 2, 1].map((k) => (
        <g key={k} transform={`translate(${-0.8 * k} ${0.84 * k})`}>{layer(ext, false)}</g>
      ))}
      {layer(top, true)}
    </>
  )
}

const r1 = (n: number) => Math.round(n * 10) / 10

/**
 * One face of a tower, drawn in the face's own skewed coordinates (x 0..hw,
 * y down from the roof edge): pilasters at the corners, a parapet lip, floor
 * slabs between the window rows, and windows with a frame, a sill, a mullion
 * and a transom. The details are a few long paths, not one element each.
 */
function Face({ hw, from, to, tone, face, seed, sparse, extraLit }: { hw: number; from: number; to: number; tone: Tone; face: "l" | "r"; seed: number; sparse: boolean; extraLit: number }) {
  const step = hw / 3
  const rowStep = sparse ? 56 : 28
  const ww = step * 0.44
  const wins: React.ReactNode[] = []
  let frames = ""
  let sills = ""
  let bars = ""
  let slabs = ""
  let r = 0
  for (let y = from; y < to; y += rowStep, r++) {
    const mid = y + 14 + (rowStep - 14) / 2
    // Floor slab between this row and the next; a deeper band every fifth floor.
    slabs += `M0 ${r1(mid - (r % 5 === 4 ? 1.6 : 0.7))}h${r1(hw)}v${r % 5 === 4 ? 3.2 : 1.4}h${r1(-hw)}Z`
    for (let c = 0; c < 3; c++) {
      const n = r * 3 + c + seed
      const lit = n % 9 === 0 || (extraLit > 0 && n % (12 - extraLit) === 4)
      const x = step * c + step * 0.28
      frames += `M${r1(x - 1.2)} ${r1(y - 1.2)}h${r1(ww + 2.4)}v16.4h${r1(-ww - 2.4)}Z`
      sills += `M${r1(x - 2)} ${r1(y + 14.6)}h${r1(ww + 4)}v2.2h${r1(-ww - 4)}Z`
      bars += `M${r1(x + ww / 2)} ${y}v14M${r1(x)} ${y + 5}h${r1(ww)}`
      wins.push(<rect key={`${r}-${c}`} x={r1(x)} y={y} width={r1(ww)} height={14} fill={`var(--tw2-${tone}-${lit ? "lit" : "win"})`} />)
    }
  }
  const faceFill = `var(--tw2-${tone}-${face})`
  return (
    <>
      <path d={`M0 0h3v${to}H0ZM${r1(hw - 3)} 0h3v${to}h-3Z`} fill={`var(--tw2-${tone}-ext)`} opacity={0.16} />
      <path d={slabs} fill={`var(--tw2-${tone}-ext)`} opacity={0.22} />
      <path d={frames} fill={`var(--tw2-${tone}-frame)`} />
      <path d={sills} fill={`var(--tw2-${tone}-sill)`} />
      {wins}
      <path d={bars} stroke={faceFill} strokeWidth={1.1} fill="none" />
      <rect x={0} y={0} width={hw} height={6} fill={`var(--tw2-${tone}-lip)`} />
      <rect x={0} y={6} width={hw} height={2.5} fill={`var(--tw2-${tone}-ext)`} opacity={0.35} />
    </>
  )
}

/** Faint floor lines on a pale background tower face. */
function paleLines(hw: number, len: number) {
  let d = ""
  for (let y = 26; y < len; y += 28) d += `M0 ${y}h${hw}`
  return d
}

/** A small rooftop box (AC unit) as a mini prism whose base hides behind the parapet. */
function RoofBox({ x, y, hw, h, tone }: { x: number; y: number; hw: number; h: number; tone: Tone }) {
  const dy = hw * SLOPE
  return (
    <g>
      <polygon points={`${x},${y - h} ${x - hw},${y - h + dy} ${x - hw},${y + dy + 4} ${x},${y + 4}`} fill={`var(--tw2-${tone}-roof-l)`} />
      <polygon points={`${x},${y - h} ${x + hw},${y - h + dy} ${x + hw},${y + dy + 4} ${x},${y + 4}`} fill={`var(--tw2-${tone}-roof-r)`} />
      <path d={`M${x + 2} ${y - h + 4 + 0.8} l${hw - 4} ${r1((hw - 4) * SLOPE)} M${x + 2} ${y - h + 7.5} l${hw - 4} ${r1((hw - 4) * SLOPE)}`} stroke={`var(--tw2-${tone}-ext)`} strokeOpacity={0.45} strokeWidth={1} fill="none" />
    </g>
  )
}

/** Rooftop: two AC units on every tower, and a slim mast with a cross arm on Jobs. */
function Roof({ t }: { t: Tower }) {
  const dy = t.hw * SLOPE
  const at = (side: -1 | 1, f: number) => ({ x: t.cx + side * t.hw * f, y: t.top + dy * f })
  const a = at(-1, 0.48)
  const b = at(1, 0.6)
  const u = Math.max(7, t.hw * 0.1)
  return (
    <>
      {t.product === "jobs" && (
        <g>
          <rect x={t.cx - 5} y={t.top - 12} width={10} height={16} fill={`var(--tw2-${t.tone}-roof-r)`} />
          <rect x={t.cx - 1.4} y={t.top - 74} width={2.8} height={66} fill="var(--tw2-mast)" />
          <rect x={t.cx - 9} y={t.top - 52} width={18} height={2} fill="var(--tw2-mast)" />
          <rect x={t.cx - 6} y={t.top - 34} width={12} height={2} fill="var(--tw2-mast)" />
          <circle cx={t.cx} cy={t.top - 76} r={2.6} fill="var(--tw2-mast)" />
        </g>
      )}
      <RoofBox x={a.x} y={a.y - 4} hw={u} h={12} tone={t.tone} />
      <RoofBox x={b.x} y={b.y - 2} hw={u * 0.8} h={9} tone={t.tone} />
    </>
  )
}

/** Small splashes where the rain lands on the roof edges (only during the rain moment). */
function Splashes({ t }: { t: Tower }) {
  const dy = t.hw * SLOPE
  const spots: [number, number][] = [
    [t.cx - t.hw * 0.78, t.top + dy * 0.78],
    [t.cx - t.hw * 0.22, t.top + dy * 0.22],
    [t.cx + t.hw * 0.34, t.top + dy * 0.34],
    [t.cx + t.hw * 0.86, t.top + dy * 0.86],
  ]
  return (
    <g className="tw-splashes" aria-hidden="true">
      {spots.map(([x, y], k) => (
        <g key={k} transform={`translate(${r1(x)} ${r1(y - 1)}) scale(1.5)`}>
          <g className="tw-splash" style={{ animationDelay: `${((k * 0.23 + t.hw * 0.01) % 0.6).toFixed(2)}s` }}>
            <path d="M-6 0 Q0 -3 6 0" fill="none" stroke="var(--tw2-rain)" strokeWidth={1.4} strokeLinecap="round" />
            <path d="M-2.5 -2.5 L-5.5 -8 M0 -3 V-10 M2.5 -2.5 L5.5 -8" stroke="var(--tw2-rain)" strokeWidth={1.4} strokeLinecap="round" />
            <circle cx={-7.5} cy={-11} r={1.1} fill="var(--tw2-rain)" />
            <circle cx={7.5} cy={-11} r={1.1} fill="var(--tw2-rain)" />
          </g>
        </g>
      ))}
    </g>
  )
}

/**
 * Quiet background buildings beyond the drawing's edges. When the frame is
 * wider than the drawing (the art fits inside it), these fill the sides so the
 * skyline runs the full width instead of stopping at the drawing.
 */
function wings(w: number): Pale[] {
  const out: Pale[] = []
  const hws = [62, 54, 70, 58, 66, 52, 72, 60]
  const tops = [360, 470, 300, 420, 340, 500, 390, 450]
  for (const side of [-1, 1]) {
    let x = side < 0 ? -36 : w + 36
    for (let k = 0; k < 8; k++) {
      const hw = hws[(k + (side > 0 ? 3 : 0)) % hws.length]
      x += side * (hw + 18)
      out.push({ cx: x, hw, top: tops[(k + (side > 0 ? 5 : 0)) % tops.length] })
      x += side * hw
    }
  }
  return out
}

function TowerShape({ t, i, lifted, sparse, progress, label, direct, onFocus, onOpen }: { t: Tower; i: number; lifted: boolean; sparse: boolean; progress: number; label: string; direct: boolean; onFocus?: (p: Product) => void; onOpen?: (p: Product) => void }) {
  const dy = t.hw * SLOPE
  const bottom = H + 200
  const signScale = Math.min(1, (t.hw - 6) / 88)
  const signX = (t.hw - 88 * signScale) / 2
  const pick = () => onFocus?.(t.product)
  /** A lifted tower opens its product, like the Visit button; otherwise the click lifts it. */
  /* On touch screens (direct) there is no hover to lift it first, so one tap lifts and opens. */
  const press = () => {
    if (direct) pick()
    if ((lifted || direct) && onOpen) onOpen(t.product)
    else pick()
  }
  return (
    <g
      className="tw-tower"
      data-focus={lifted}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={lifted}
      onClick={press}
      onMouseEnter={direct ? undefined : pick}
      onFocus={pick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          press()
        }
      }}
    >
      <Roof t={t} />
      <polygon className="tw-face" points={`${t.cx},${t.top} ${t.cx - t.hw},${t.top + dy} ${t.cx - t.hw},${bottom} ${t.cx},${bottom}`} fill={`var(--tw2-${t.tone}-l)`} stroke={`var(--tw2-${t.tone}-edge)`} strokeWidth={1.5} />
      <polygon points={`${t.cx},${t.top} ${t.cx + t.hw},${t.top + dy} ${t.cx + t.hw},${bottom} ${t.cx},${bottom}`} fill={`var(--tw2-${t.tone}-r)`} stroke={`var(--tw2-${t.tone}-edge)`} strokeWidth={1.5} />
      <g transform={`translate(${t.cx - t.hw} ${t.top + dy}) skewY(-${SKEW})`}>
        <Face hw={t.hw} from={30} to={H - t.top} tone={t.tone} face="l" seed={i} sparse={sparse} extraLit={progress} />
      </g>
      <g transform={`translate(${t.cx} ${t.top}) skewY(${SKEW})`}>
        <Face hw={t.hw} from={150} to={H - t.top} tone={t.tone} face="r" seed={i + 4} sparse={sparse} extraLit={progress} />
        <g transform={`translate(${signX} 30) scale(${signScale})`}>
          <Sign product={t.product} tone={t.tone} name={label} />
        </g>
      </g>
      <Splashes t={t} />
    </g>
  )
}

function CloudShape({ c, raining, asButton, roomy, label, onPress }: { c: Cloud; raining: boolean; asButton: boolean; roomy: boolean; label: string; onPress: () => void }) {
  // Slanted drops of varied length in two staggered rows, falling along their slant.
  const drops = []
  for (let k = 0; k < 13; k++) {
    const len = DROP_LEN[k % DROP_LEN.length]
    const x = 22 + k * 12 + (k % 2) * 4
    const y = 44 + (k % 3) * 7
    drops.push(<line key={k} className="tw-drop" style={{ animationDelay: `${((k * 0.29) % 0.6).toFixed(2)}s` }} x1={x} y1={y} x2={r1(x - len * 0.3)} y2={y + len} stroke="var(--tw2-rain)" strokeWidth={k % 3 === 1 ? 2 : 2.6} strokeLinecap="round" />)
  }
  const press = (e: React.SyntheticEvent) => {
    e.stopPropagation()
    onPress()
  }
  return (
    <g
      transform={`translate(${c.x} ${c.y}) scale(${c.s})`}
      className={asButton ? "scene-btn" : undefined}
      role={asButton ? "button" : undefined}
      tabIndex={asButton ? 0 : undefined}
      aria-label={asButton ? label : undefined}
      aria-pressed={asButton ? raining : undefined}
      onClick={asButton ? press : undefined}
      onKeyDown={
        asButton
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                press(e)
              }
            }
          : undefined
      }
    >
      {/* Small screens draw the clouds small: an invisible area around each keeps them easy to tap. */}
      {asButton && roomy && <rect x={-30} y={-50} width={256} height={140} fill="transparent" />}
      <g className="tw-rain-group">{drops}</g>
      <path d={CLOUD} fill={c.alt ? "var(--tw2-cloud-2)" : "var(--tw2-cloud)"} />
    </g>
  )
}

function Umbrella({ w }: { w: number }) {
  const cx = w / 2
  const left = -10
  const right = w + 10
  const seg = (right - left) / 6
  const apex = 110
  const hem = 238
  const panels = []
  const ribs: string[] = []
  const seams: string[] = []
  const tips = []
  for (let k = 0; k < 6; k++) {
    const a = left + seg * k
    const b = a + seg
    const m = (a + b) / 2
    panels.push(<path key={k} d={`M${cx} ${apex} L${a} ${hem} Q${m} ${hem - 24} ${b} ${hem} Z`} fill={k % 2 ? "var(--tw2-umb-b)" : "var(--tw2-umb-a)"} />)
    // A stitched hem a little inside each scallop, and a faint centre seam down each panel.
    seams.push(`M${r1(a + (cx - a) * 0.06)} ${r1(hem - (hem - apex) * 0.06)} Q${r1(m + (cx - m) * 0.06)} ${r1(hem - 24 - (hem - apex) * 0.05)} ${r1(b + (cx - b) * 0.06)} ${r1(hem - (hem - apex) * 0.06)}`)
    seams.push(`M${cx} ${apex + 10} L${r1(m + (cx - m) * 0.08)} ${r1(hem - 22)}`)
  }
  for (let k = 0; k <= 6; k++) {
    const a = left + seg * k
    ribs.push(`M${cx} ${apex} L${r1(a)} ${hem}`)
    tips.push(<circle key={k} cx={r1(a + (cx - a) * 0.005)} cy={hem} r={3} fill="var(--tw2-umb-rib)" />)
  }
  return (
    <g className="tw-umbrella">
      <path d={`M${cx} ${hem - 30} V448`} stroke="var(--tw2-umb-a)" strokeWidth={6} strokeLinecap="round" />
      {panels}
      <path d={seams.join("")} fill="none" stroke="var(--tw2-umb-seam)" strokeWidth={1.2} strokeDasharray="5 4" />
      <path d={ribs.join("")} fill="none" stroke="var(--tw2-umb-rib)" strokeWidth={2} strokeLinecap="round" />
      {tips}
      {/* Top: a small ring over the apex, the shaft tip and a pointed finial. */}
      <rect x={cx - 8} y={apex - 4} width={16} height={7} rx={3} fill="var(--tw2-umb-rib)" />
      <path d={`M${cx} ${apex - 4} V86`} stroke="var(--tw2-umb-a)" strokeWidth={5} strokeLinecap="round" />
      <path d={`M${cx - 4} 88 L${cx} 70 L${cx + 4} 88 Z`} fill="var(--tw2-umb-rib)" />
      <circle cx={cx} cy={88} r={4} fill="var(--tw2-umb-rib)" />
      {/* Runner on the shaft under the canopy, then the curved J handle with its grip. */}
      <rect x={cx - 6} y={hem + 4} width={12} height={10} rx={3} fill="var(--tw2-umb-rib)" />
      <path d={`M${cx} 448 V470 C${cx} 506 ${cx - 46} 506 ${cx - 46} 474`} fill="none" stroke="var(--tw2-umb-grip)" strokeWidth={12} strokeLinecap="round" />
      <path d={`M${cx - 7} 444 H${cx + 7}`} stroke="var(--tw2-umb-rib)" strokeWidth={4} strokeLinecap="round" />
    </g>
  )
}

export type TowersSceneHandle = { playRain: () => void }

export type TowersSceneProps = {
  variant?: "panel" | "hub"
  /** The product whose tower is lifted. */
  focus?: Product | null
  onFocus?: (p: Product) => void
  /** Called when a lifted tower is pressed (the hub opens that product). */
  onOpen?: (p: Product) => void
  /** Onboarding steps finished (0–5): a few more windows light up. */
  progress?: number
  /** Lighter variant for phones: fewer windows, no pale towers, no cloud drift, clouds aren't separate buttons. */
  mobile?: boolean
  /** Touch screens showing the full scene: one tap on a tower lifts it and opens its product, clouds get a roomier tap area and don't drift. */
  touch?: boolean
  /** "full" (default), "band" (≈390×250 view of the tower tops) or "strip" (56px tall tiny crop). */
  crop?: "full" | "band" | "strip"
  /** Bump to play the rain moment from outside (e.g. the whole phone band is the tap target). */
  rainKey?: number
  className?: string
  eager?: boolean
  label?: string
}

export const TowersScene = React.forwardRef<TowersSceneHandle, TowersSceneProps>(function TowersScene(
  { variant = "panel", focus = null, onFocus, onOpen, progress = 0, mobile = false, touch = false, crop = "full", rainKey, className, eager = false, label },
  ref,
) {
  const tr = useT()
  const layout = LAYOUTS[variant]
  const [raining, setRaining] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const playRain = React.useCallback(() => {
    if (timer.current) return // one moment at a time; re-triggerable once it ends
    setRaining(true)
    timer.current = setTimeout(() => {
      setRaining(false)
      timer.current = null
    }, 5100)
  }, [])

  React.useImperativeHandle(ref, () => ({ playRain }), [playRain])

  const lastKey = React.useRef(rainKey)
  React.useEffect(() => {
    if (rainKey !== undefined && rainKey !== lastKey.current) {
      lastKey.current = rainKey
      playRain()
    }
  }, [rainKey, playRain])

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const viewBox = crop === "full" ? `0 0 ${layout.w} ${H}` : layout.crops[crop]
  const [, , vw, vh] = viewBox.split(" ").map(Number)
  const cloudLabel = tr({ ar: "سحابة: اضغط لتمطر", en: "Cloud: press to make it rain" })

  // The sky colour fills the whole frame, so the drawing never sits in a visible box when it fits inside it.
  return (
    <SceneFrame ratio={vw / vh} eager={eager} label={label} className={["bg-[var(--tw2-sky)]", className].filter(Boolean).join(" ")}>
      <svg viewBox={viewBox} preserveAspectRatio={crop === "full" ? "xMidYMax meet" : "xMidYMin meet"} data-raining={raining} style={crop === "full" ? { overflow: "visible" } : undefined}>
        <rect x={-layout.w - 50} y={-50} width={layout.w * 3 + 100} height={H + 100} fill="var(--tw2-sky)" />
        <g className={mobile || touch ? undefined : "tw-clouds"}>
          {layout.clouds.map((c, i) => (
            <CloudShape key={i} c={c} raining={raining} asButton={!mobile && crop === "full"} roomy={touch} label={cloudLabel} onPress={playRain} />
          ))}
        </g>
        <g className="tw-city" style={{ transformOrigin: `${layout.w / 2}px ${H}px` }}>
          {!mobile &&
            [...(crop === "full" ? wings(layout.w) : []), ...layout.pale].map((p, i) => {
              const dy = p.hw * SLOPE
              return (
                <g key={i}>
                  <polygon points={`${p.cx},${p.top} ${p.cx - p.hw},${p.top + dy} ${p.cx - p.hw},${H + 200} ${p.cx},${H + 200}`} fill="var(--tw2-pale-l)" />
                  <polygon points={`${p.cx},${p.top} ${p.cx + p.hw},${p.top + dy} ${p.cx + p.hw},${H + 200} ${p.cx},${H + 200}`} fill="var(--tw2-pale-r)" />
                  <path d={paleLines(p.hw, H - p.top)} transform={`translate(${p.cx - p.hw} ${p.top + dy}) skewY(-${SKEW})`} stroke="var(--tw2-pale-line)" strokeWidth={1} fill="none" />
                  <path d={paleLines(p.hw, H - p.top)} transform={`translate(${p.cx} ${p.top}) skewY(${SKEW})`} stroke="var(--tw2-pale-line)" strokeWidth={1} fill="none" />
                </g>
              )
            })}
          {layout.towers.map((t, i) => (
            <TowerShape key={t.product} t={t} i={i} lifted={focus === t.product} sparse={mobile} progress={progress} label={tr(NAMES[t.product])} direct={touch} onFocus={onFocus} onOpen={onOpen} />
          ))}
        </g>
        <Umbrella w={layout.w} />
      </svg>
    </SceneFrame>
  )
})

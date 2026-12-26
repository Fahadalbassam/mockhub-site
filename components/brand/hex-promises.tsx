import { cn } from "@/lib/utils"

/*
 * Hexagon promises (docs/design/canvas/SignInA): large two-tone hexagon cells
 * that hold their text inside (a title and one line). Ink, sand, stone, in
 * that order; the ink cell inverts in dark mode so it never disappears.
 */

export type HexPromise = { title: string; line: string; href?: string }

const TONES = [
  { l: "var(--hx-ink-l)", r: "var(--hx-ink-r)", title: "var(--paper)", line: "var(--hp-ink-line)" },
  { l: "#E3D6BE", r: "#D8C9AE", title: "#1F1D1A", line: "#3D3932" },
  { l: "#B3AEA4", r: "#A29D93", title: "#1F1D1A", line: "#2E2B27" },
]

const W = 96 // half width
const D = 54.72 // slant drop
const H = 110 // straight edge

function Cell({ cx, top, tone, p, small }: { cx: number; top: number; tone: (typeof TONES)[number]; p: HexPromise; small?: boolean }) {
  const mid = top + D + H / 2
  const body = (
    <>
      <polygon points={`${cx},${top} ${cx - W},${top + D} ${cx - W},${top + D + H} ${cx},${top + 2 * D + H}`} fill={tone.l} />
      <polygon points={`${cx},${top} ${cx + W},${top + D} ${cx + W},${top + D + H} ${cx},${top + 2 * D + H}`} fill={tone.r} />
      <text x={cx} y={mid - (small ? 2 : 4)} textAnchor="middle" fontSize={small ? 26 : 22} fontWeight={600} fill={tone.title} fontFamily="var(--font-plex-arabic), var(--font-plex), sans-serif">{p.title}</text>
      {!small && <text x={cx} y={mid + 24} textAnchor="middle" fontSize={14} fill={tone.line} fontFamily="var(--font-plex-arabic), var(--font-plex), sans-serif">{p.line}</text>}
    </>
  )
  return p.href ? (
    <a href={p.href} className="outline-none [&:focus-visible>polygon]:opacity-80 hover:[&>polygon]:opacity-90">
      <title>{`${p.title}: ${p.line}`}</title>
      {body}
    </a>
  ) : (
    <g>{body}</g>
  )
}

/** Three cells: two side by side, the third tucked beneath between them. */
export function HexPromises({ items, className, small = false, label }: { items: [HexPromise, HexPromise, HexPromise]; className?: string; small?: boolean; label?: string }) {
  return (
    <svg viewBox="70 0 416 400" role={label ? "img" : undefined} aria-label={label} className={cn("block h-auto w-full", className)}>
      <Cell cx={176} top={0} tone={TONES[0]} p={items[0]} small={small} />
      <Cell cx={380} top={0} tone={TONES[1]} p={items[1]} small={small} />
      <Cell cx={278} top={176.72} tone={TONES[2]} p={items[2]} small={small} />
    </svg>
  )
}

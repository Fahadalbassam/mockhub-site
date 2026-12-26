"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/*
 * Repeating background patterns. Each drifts very
 * slowly, pauses when off screen, and stays still under reduced motion
 * (the global reduced-motion rule stops the animation).
 */

/**
 * One background system: hexagons (honeycomb lines,
 * scattered two-tone trios, 3D on dark), plus the Jobs tick for empty and
 * success states. "hexLine" / "hexTrio" are kept as older names.
 */
export type PatternName = "honeycomb" | "trios" | "hexDark" | "hexGrid" | "check" | "hexLine" | "hexTrio"

/** Horizontal repeat of each tile: the drift moves exactly two tiles, so the loop has no jump. */
const PERIOD: Record<PatternName, number> = { honeycomb: 60, hexLine: 60, hexDark: 60, hexGrid: 60, trios: 220, hexTrio: 220, check: 64 }

function Tile({ name, id }: { name: PatternName; id: string }) {
  switch (name) {
    case "check":
      return (
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M18 34 L28 44 L46 22" fill="none" stroke="var(--pattern)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </pattern>
      )
    case "hexGrid":
      // Seamless two-tone grid that follows the theme (--hex-l / --hex-r in globals.css).
      return (
        <pattern id={id} width="60" height="128" patternUnits="userSpaceOnUse">
          {[[30, 2], [0, 66], [60, 66], [0, -62], [60, -62]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <polygon points={`${x},${y} ${x - 28},${y + 16} ${x - 28},${y + 60} ${x},${y + 76}`} fill="var(--hex-l)" />
              <polygon points={`${x},${y} ${x + 28},${y + 16} ${x + 28},${y + 60} ${x},${y + 76}`} fill="var(--hex-r)" />
            </g>
          ))}
        </pattern>
      )
    case "hexDark":
      return (
        <pattern id={id} width="60" height="128" patternUnits="userSpaceOnUse">
          <polygon points="30,2 2,18 2,62 30,78" fill="var(--hexd-a)" />
          <polygon points="30,2 58,18 58,62 30,78" fill="var(--hexd-b)" />
          <polygon points="60,66 32,82 32,126 60,142" fill="var(--hexd-a)" />
          <polygon points="60,66 88,82 88,126 60,142" fill="var(--hexd-b)" />
          <polygon points="0,66 -28,82 -28,126 0,142" fill="var(--hexd-a)" />
          <polygon points="0,66 28,82 28,126 0,142" fill="var(--hexd-b)" />
          {/* Odd-row cells repeated one tile up, so tiles meet without seams. */}
          <polygon points="0,-62 -28,-46 -28,-2 0,14" fill="var(--hexd-a)" />
          <polygon points="0,-62 28,-46 28,-2 0,14" fill="var(--hexd-b)" />
          <polygon points="60,-62 32,-46 32,-2 60,14" fill="var(--hexd-a)" />
          <polygon points="60,-62 88,-46 88,-2 60,14" fill="var(--hexd-b)" />
        </pattern>
      )
    case "trios":
    case "hexTrio":
      return (
        <pattern id={id} width="220" height="190" patternUnits="userSpaceOnUse" patternTransform="translate(20 20)">
          {[0, 1].map((i) => (
            <g key={i} transform={i ? "translate(110 95)" : undefined}>
              <polygon points="20,0 0,12 0,46 20,58" fill="var(--tone-2)" />
              <polygon points="20,0 40,12 40,46 20,58" fill="var(--tone-3)" />
              <polygon points="66,0 46,12 46,46 66,58" fill="var(--tone-4)" />
              <polygon points="66,0 86,12 86,46 66,58" fill="var(--tone-2)" />
              <polygon points="112,0 92,12 92,46 112,58" fill="var(--tone-1)" />
              <polygon points="112,0 132,12 132,46 112,58" fill="var(--tone-3)" />
            </g>
          ))}
        </pattern>
      )
    case "honeycomb":
    case "hexLine":
    default:
      return (
        <pattern id={id} width="60" height="128" patternUnits="userSpaceOnUse">
          <polygon points="30,0 60,16 60,64 30,80 0,64 0,16" fill="none" stroke="var(--pattern)" strokeWidth="2" />
          <polygon points="60,64 90,80 90,128 60,144 30,128 30,80" fill="none" stroke="var(--pattern)" strokeWidth="2" />
          <polygon points="0,64 30,80 30,128 0,144 -30,128 -30,80" fill="none" stroke="var(--pattern)" strokeWidth="2" />
          <polygon points="60,-64 90,-48 90,0 60,16 30,0 30,-48" fill="none" stroke="var(--pattern)" strokeWidth="2" />
          <polygon points="0,-64 30,-48 30,0 0,16 -30,0 -30,-48" fill="none" stroke="var(--pattern)" strokeWidth="2" />
        </pattern>
      )
  }
}

export function Pattern({ name, className, still = false }: { name: PatternName; className?: string; still?: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)
  const id = `p-${name}-${React.useId().replace(/[^a-z0-9]/gi, "")}`

  React.useEffect(() => {
    const el = ref.current
    if (!el || still) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" })
    io.observe(el)
    return () => io.disconnect()
  }, [still])

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <svg
        className={cn("absolute -inset-[240px] h-[calc(100%+480px)] w-[calc(100%+480px)]", !still && "drift")}
        data-paused={!visible}
        style={{ "--drift-x": `${-2 * PERIOD[name]}px` } as React.CSSProperties}
      >
        <defs>
          <Tile name={name} id={id} />
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  )
}

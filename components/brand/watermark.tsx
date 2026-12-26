import { cn } from "@/lib/utils"

/**
 * The one watermark: three layered hexagons running off a page edge, in
 * tones barely darker than the background. At most one per screen.
 */
export function HexWatermark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 152 124" aria-hidden className={cn("pointer-events-none absolute select-none", className)}>
      <polygon points="40,0 0,22 0,86 40,108" fill="var(--tone-4)" />
      <polygon points="40,0 80,22 80,86 40,108" fill="var(--tone-1)" />
      <polygon points="96,40 72,53 72,91 96,104" fill="var(--tone-2)" />
      <polygon points="96,40 120,53 120,91 96,104" fill="var(--tone-3)" />
      <polygon points="132,78 118,86 118,108 132,116" fill="var(--tone-1)" />
      <polygon points="132,78 146,86 146,108 132,116" fill="var(--tone-3)" />
    </svg>
  )
}

import { IMPACT_COUNTS, IMPACT_OUTPUTS, IMPACT_STAGES } from "@/lib/data/education"
import { tx, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** A small two-tone pointy-top hexagon with a number in it. */
export function HexNumber({ n, strong = false, className }: { n: number | string; strong?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 56 64" className={cn("block h-16 w-14 shrink-0", className)} aria-hidden>
      <polygon points="28,0 0,16 0,48 28,64" fill={strong ? "var(--hx-ink-l)" : "var(--hex-l)"} />
      <polygon points="28,0 56,16 56,48 28,64" fill={strong ? "var(--hx-ink-r)" : "var(--hex-r)"} />
      <text x="28" y="38" textAnchor="middle" fontSize="17" fontWeight="600" fill={strong ? "var(--paper)" : "var(--foreground)"} style={{ fontFamily: "var(--font-plex-arabic), var(--font-plex), sans-serif" }}>
        {n}
      </text>
    </svg>
  )
}

/**
 * «مسار الأثر»: seven hexagon cells joined by a thin line (university → … →
 * sustainable economic impact). A row on wide screens; a vertical zig-zag on
 * phones. Still: no motion. Used on hub /universities, the university home and
 * the university incubator.
 */
/** Renders on the server where it can (no browser code), so it takes the language as a prop. */
export function ImpactPath({ lang, counts = false, outputs = true, className, compact = false }: { lang: Lang; counts?: boolean; outputs?: boolean; className?: string; compact?: boolean }) {
  const tr = (t: Txt) => tx(lang, t)
  const last = IMPACT_STAGES.length - 1
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Wide screens: one row joined by a line through the cell centres */}
      <ol className={cn("relative hidden grid-cols-7 gap-2", compact ? "xl:grid" : "md:grid")}>
        <span aria-hidden className="absolute inset-x-[7%] top-8 h-px bg-border" />
        {IMPACT_STAGES.map((s, i) => (
          <li key={s.en} className="relative flex flex-col items-center gap-2 text-center">
            <HexNumber n={i + 1} strong={i === 0 || i === last} />
            <span className="text-sm font-medium leading-snug">{tr(s)}</span>
            {counts && IMPACT_COUNTS[i] && <span className="text-xs text-muted-foreground tabular">{tr(IMPACT_COUNTS[i] as Txt)}</span>}
          </li>
        ))}
      </ol>
      {/* Phones: a vertical zig-zag */}
      <ol className={cn("relative flex flex-col", compact ? "xl:hidden" : "md:hidden")}>
        <span aria-hidden className="absolute inset-y-8 start-1/2 w-px -translate-x-1/2 bg-border rtl:translate-x-1/2" />
        {IMPACT_STAGES.map((s, i) => {
          const flip = i % 2 === 1
          return (
            <li key={s.en} className={cn("relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-0.5", flip && "[&>.lbl]:order-3 [&>.pad]:order-1")}>
              <span className={cn("lbl flex flex-col text-sm", flip ? "items-start text-start" : "items-end text-end")}>
                <span className="font-medium leading-snug">{tr(s)}</span>
                {counts && IMPACT_COUNTS[i] && <span className="text-xs text-muted-foreground tabular">{tr(IMPACT_COUNTS[i] as Txt)}</span>}
              </span>
              <span className="order-2"><HexNumber n={i + 1} strong={i === 0 || i === last} className="h-14 w-12" /></span>
              <span className="pad" />
            </li>
          )
        })}
      </ol>
      {outputs && (
        <dl className={cn("grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-3", compact ? "xl:grid-cols-5" : "lg:grid-cols-5")}>
          {IMPACT_OUTPUTS.map((o, i) => (
            <div key={o.label.en} className={cn("flex flex-col gap-1 bg-card p-4 md:p-5", i === IMPACT_OUTPUTS.length - 1 && "col-span-2 sm:col-span-1")}>
              <dt className="order-2 text-sm text-muted-foreground">{tr(o.label)}</dt>
              <dd className="text-2xl font-semibold tabular">{tr(o.value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

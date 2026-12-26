import type { SVGProps } from "react"
import { cn } from "@/lib/utils"

type MarkProps = SVGProps<SVGSVGElement> & { title?: string }

function Svg({ title, children, className, ...props }: MarkProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      className={cn("shrink-0", className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  )
}

/** The group: one hub joined to three points. A placeholder mark. */
export function GroupMark(props: MarkProps) {
  return (
    <Svg {...props}>
      <path d="M60 60 V22 M60 60 L27 79 M60 60 L93 79" fill="none" stroke="currentColor" strokeWidth="8" />
      <circle cx="60" cy="60" r="16" fill="currentColor" />
      <circle cx="60" cy="22" r="11" fill="currentColor" />
      <circle cx="27" cy="79" r="11" fill="currentColor" />
      <circle cx="93" cy="79" r="11" fill="currentColor" />
    </Svg>
  )
}

/** Jobs: three steps up. A placeholder mark. */
export function JobsMark(props: MarkProps) {
  return (
    <Svg {...props}>
      <path d="M18 94 H46 V66 H74 V38 H102" fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

/** Seerah: a career card with a check. */
export function SeerahMark(props: MarkProps) {
  return (
    <Svg {...props}>
      <rect x="12" y="28" width="96" height="64" rx="12" fill="none" stroke="currentColor" strokeWidth="7" />
      <circle cx="38" cy="54" r="9" fill="currentColor" />
      <path d="M56 50 H90 M56 64 H80" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <path d="M74 78 L80 84 L92 72" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

/** Incubator: three circles, small to large. Uses the layer colours. A placeholder mark. */
export function IncubatorMark({ mono = false, ...props }: MarkProps & { mono?: boolean }) {
  const f = (v: string) => (mono ? "currentColor" : `var(${v})`)
  return (
    <Svg viewBox="0 0 220 110" {...props}>
      <circle cx="34" cy="75" r="20" fill={f("--hx-stone-r")} />
      <circle cx="96" cy="67" r="28" fill={f("--hx-sand-r")} />
      <circle cx="174" cy="55" r="40" fill={f("--hx-ink-r")} />
    </Svg>
  )
}

/** Rihlati: a travel case. */
export function RihlatiMark(props: MarkProps) {
  return (
    <Svg {...props}>
      <path d="M46 30 V18 H74 V30" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
      <rect x="24" y="30" width="72" height="68" rx="12" fill="none" stroke="currentColor" strokeWidth="7" />
      <path d="M44 36 V92 M76 36 V92" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <circle cx="40" cy="108" r="5" fill="currentColor" />
      <circle cx="80" cy="108" r="5" fill="currentColor" />
    </Svg>
  )
}

export const PRODUCT_NAMES = {
  hub: { ar: "مجموعة موك هب", en: "MockHub Group" },
  jobs: { ar: "وظائف موك هب", en: "MockHub Jobs" },
  seerah: { ar: "سيرة موك هب", en: "MockHub Seerah" },
  incubator: { ar: "حاضنة موك هب الرقمية", en: "MockHub Digital Incubator" },
  rihlati: { ar: "رحلاتي", en: "Rihlati" },
} as const

const MARKS = { hub: GroupMark, jobs: JobsMark, seerah: SeerahMark, incubator: IncubatorMark, rihlati: RihlatiMark }

export function ProductLogo({
  product,
  lang,
  className,
  markClassName,
}: {
  product: keyof typeof MARKS
  lang: "ar" | "en"
  className?: string
  markClassName?: string
}) {
  const Mark = MARKS[product]
  const wide = product === "incubator"
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-semibold", className)}>
      <Mark className={cn(wide ? "h-7 w-14" : "size-8", markClassName)} />
      <span className="text-[1.05rem] leading-none">{PRODUCT_NAMES[product][lang]}</span>
    </span>
  )
}

import { cn } from "@/lib/utils"

/*
 * Layered product figures for the hub stage. Each sits on a soft disc and is
 * drawn in the four layers, so it reads as an object, not an icon.
 */

type FigureProps = { className?: string; active?: boolean }

function Disc({ active }: { active?: boolean }) {
  return <circle cx="44" cy="44" r="42" fill={active ? "var(--fig-bg-strong)" : "var(--fig-bg)"} />
}

export function JobsFigure({ className, active }: FigureProps) {
  return (
    <svg viewBox="0 0 88 88" aria-hidden className={cn("size-22", className)}>
      <Disc active={active} />
      <path d="M20 64 H36 V48 H52 V32 H68" fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 74 H66" stroke="var(--fig-line)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function SeerahFigure({ className, active }: FigureProps) {
  return (
    <svg viewBox="0 0 88 88" aria-hidden className={cn("size-22", className)}>
      <Disc active={active} />
      <rect x="14" y="24" width="60" height="40" rx="6" fill="var(--paper-raised)" stroke="var(--ink-soft)" strokeWidth="3" />
      <circle cx="30" cy="40" r="7" fill="var(--sand)" />
      <path d="M42 36 H62 M42 46 H56" stroke="var(--stone)" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 54 H38" stroke="var(--sand)" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 54 L62 58 L68 50" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function StandFigure({ className, active }: FigureProps) {
  return (
    <svg viewBox="0 0 88 88" aria-hidden className={cn("size-22", className)}>
      <Disc active={active} />
      <path d="M24 68 V36 A20 20 0 0 1 64 36 V68 Z" fill="var(--sand)" />
      <path d="M31 68 V38 A13 13 0 0 1 57 38 V68 Z" fill="var(--paper-raised)" />
      <path d="M38 46 A8 8 0 0 1 50 46 M34 41 A14 14 0 0 1 54 41" fill="none" stroke="var(--stone)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 70 H72" stroke="var(--ink-soft)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function IncubatorFigure({ className, active }: FigureProps) {
  return (
    <svg viewBox="0 0 88 88" aria-hidden className={cn("size-22", className)}>
      <Disc active={active} />
      <circle cx="21" cy="55" r="8" fill="var(--hx-stone-r)" />
      <circle cx="39" cy="51" r="12" fill="var(--hx-sand-r)" />
      <circle cx="62" cy="43" r="18" fill="var(--hx-ink-r)" />
    </svg>
  )
}

export function RihlatiFigure({ className, active }: FigureProps) {
  return (
    <svg viewBox="0 0 88 88" aria-hidden className={cn("size-22", className)}>
      <Disc active={active} />
      <path d="M36 24 V16 H52 V24" fill="none" stroke="var(--ink-soft)" strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="24" y="24" width="40" height="40" rx="7" fill="var(--sand)" />
      <path d="M34 28 V60 M54 28 V60" stroke="var(--ink-soft)" strokeWidth="3" strokeLinecap="round" />
      <rect x="40" y="36" width="10" height="13" rx="2" fill="var(--paper-raised)" stroke="var(--stone)" strokeWidth="2" />
      <circle cx="32" cy="70" r="4" fill="var(--stone)" />
      <circle cx="56" cy="70" r="4" fill="var(--stone)" />
    </svg>
  )
}

export function ConsultingFigure({ className, active }: FigureProps) {
  return (
    <svg viewBox="0 0 88 88" aria-hidden className={cn("size-22", className)}>
      <Disc active={active} />
      <circle cx="32" cy="34" r="8" fill="var(--ink)" />
      <circle cx="56" cy="34" r="8" fill="var(--sand)" />
      <path d="M18 64 C18 52 26 46 32 46 C38 46 46 52 46 64" fill="var(--ink)" />
      <path d="M42 64 C42 52 50 46 56 46 C62 46 70 52 70 64" fill="var(--sand)" />
    </svg>
  )
}

export const FIGURES = {
  jobs: JobsFigure,
  seerah: SeerahFigure,
  stand: StandFigure,
  incubator: IncubatorFigure,
  rihlati: RihlatiFigure,
  consulting: ConsultingFigure,
}

"use client"

import * as React from "react"
import { Building, Check, GraduationCap, Landmark } from "lucide-react"
import { useLang } from "@/components/providers/lang"
import { ONE_STEP } from "@/lib/data/ecosystem"
import { tx, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useAutoStep } from "./use-auto-step"

/*
 * «خطوة واحدة، ثلاثة مستفيدين»: five things that happen on MockHub, and what each
 * one gives the university, the student and the company at the same time.
 * A table on wide screens; on phones each step opens to its three lines.
 */

const COLS: { k: "uni" | "student" | "company"; name: Txt; Icon: typeof Landmark }[] = [
  { k: "uni", name: { ar: "الجامعة", en: "University" }, Icon: Landmark },
  { k: "student", name: { ar: "الطالب", en: "Student" }, Icon: GraduationCap },
  { k: "company", name: { ar: "الشركة", en: "Company" }, Icon: Building },
]

function Hex({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 36 40" className="h-10 w-9 shrink-0" aria-hidden>
      <polygon points="18,1 35,10.5 35,29.5 18,39 1,29.5 1,10.5" className={cn("transition-colors", on ? "fill-foreground" : "fill-sand-soft")} />
    </svg>
  )
}

function Tick({ delay = 0 }: { delay?: number }) {
  return (
    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-white motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:fade-in" style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}>
      <Check className="size-3" strokeWidth={3} aria-hidden />
    </span>
  )
}

export function OneStep({ className }: { className?: string }) {
  const lang = useLang()
  const [i, setI, ref] = useAutoStep(ONE_STEP.length, 5000, 2)
  return (
    <div ref={ref} className={cn("flex flex-col gap-2", className)}>
      {/* Column heads (wide screens) */}
      <div className="hidden grid-cols-[minmax(0,1.15fr)_repeat(3,minmax(0,1fr))] px-1 pb-2 text-sm text-muted-foreground md:grid">
        <span className="px-5">{tx(lang, { ar: "خطوة في موك هب", en: "A step on MockHub" })}</span>
        {COLS.map(({ k, name, Icon }) => (
          <span key={k} className="flex items-center gap-2 px-5 font-semibold text-foreground"><Icon className="size-5" aria-hidden />{tx(lang, name)}</span>
        ))}
      </div>
      <ol className="flex flex-col gap-2">
        {ONE_STEP.map((r, k) => {
          const on = k === i
          return (
            <li key={r.title.en}>
              <button
                type="button"
                onClick={() => setI(k)}
                aria-expanded={on}
                className={cn(
                  "grid w-full grid-cols-1 rounded-3xl border text-start transition-colors md:grid-cols-[minmax(0,1.15fr)_repeat(3,minmax(0,1fr))] md:items-center",
                  on ? "border-sand bg-card" : "border-transparent hover:bg-card/60",
                )}
              >
                <span className="flex items-center gap-3.5 p-4 md:px-5 md:py-6">
                  <Hex on={on} />
                  <span className="flex flex-col">
                    <span className={cn("font-semibold leading-snug", !on && "text-ink-soft")}>{tx(lang, r.title)}</span>
                    <span className="text-sm text-muted-foreground">{tx(lang, r.sub)}</span>
                  </span>
                </span>
                {COLS.map(({ k: c, name, Icon }, j) => (
                  <span
                    key={c}
                    className={cn(
                      "gap-2.5 px-4 pb-3 text-[0.95rem] leading-relaxed md:flex md:min-h-16 md:border-s md:px-5 md:pb-0",
                      on ? "flex" : "hidden",
                      on ? "text-foreground" : "text-ink-soft",
                    )}
                  >
                    {on ? <Tick delay={j * 120} /> : <span className="mt-2 hidden size-1.5 shrink-0 rounded-full bg-sand md:block" />}
                    <span className="flex flex-col">
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground md:hidden"><Icon className="size-3.5" aria-hidden />{tx(lang, name)}</span>
                      {tx(lang, r[c])}
                    </span>
                  </span>
                ))}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

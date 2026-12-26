"use client"

import * as React from "react"
import Link from "next/link"
import { Check, ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export type ActionItem = {
  id: string
  icon: LucideIcon
  /** Leading figure, shown large so the list scans by number. */
  count: number
  title: string
  line: string
  href: string
  flag?: { label: string; tone: Tone }
}

/**
 * «ينتظر قرارك»: the short list a workspace home leads with. Only items with
 * something waiting are shown; an all-clear line replaces the list when none are.
 */
export function ActionList({ items, title, empty, columns = 2, className }: { items: ActionItem[]; title: Txt; empty: Txt; columns?: 1 | 2; className?: string }) {
  const tr = useT()
  const lang = useLang()
  const Go = lang === "ar" ? ChevronLeft : ChevronRight
  const open = items.filter((i) => i.count > 0)
  const headingId = React.useId()
  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border bg-card">
        <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
          <h2 id={headingId} className="font-semibold">{tr(title)}</h2>
        </div>
        {open.length === 0 ? (
          <p className="flex flex-1 items-center gap-3 px-5 py-6 text-muted-foreground">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted"><Check className="size-4" aria-hidden /></span>
            {tr(empty)}
          </p>
        ) : (
          <ul className={cn("grid gap-px bg-border", columns === 2 && "lg:grid-cols-2")}>
            {open.map((i, n) => {
              const Icon = i.icon
              return (
                <li key={i.id} className={cn("bg-card", columns === 2 && n === open.length - 1 && open.length % 2 === 1 && "lg:col-span-2")}>
                  <Link href={i.href} className="group flex items-center gap-4 px-5 py-4 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-ink-soft"><Icon className="size-[1.125rem]" aria-hidden /></span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                        {i.title}
                        {i.flag && <StateBadge tone={i.flag.tone}>{i.flag.label}</StateBadge>}
                      </span>
                      <span className="truncate text-sm text-muted-foreground">{i.line}</span>
                    </span>
                    <Go className="size-4 shrink-0 text-muted-foreground transition-transform rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

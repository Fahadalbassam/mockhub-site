"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLang, useT } from "@/components/providers/lang"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const FilterDrawerSheet = dynamic(() => import("@/components/portal/filter-drawer-parts").then((m) => m.FilterDrawerSheet), { ssr: false })

/**
 * Phones: one «تصفية (n)» button in place of a row of dropdowns. The drawer with the
 * fields loads on first press and ends with «اعرض N». Hide it from sm up yourself.
 */
export function FilterDrawer({
  active,
  results,
  title,
  onClear,
  className,
  children,
}: {
  /** How many filters are set; shown on the button. */
  active: number
  /** How many items the current filters show; used on the footer button. */
  results: number
  title: React.ReactNode
  onClear?: () => void
  className?: string
  children: React.ReactNode
}) {
  const tr = useT()
  const lang = useLang()
  const [open, setOpen] = React.useState(false)
  const [used, setUsed] = React.useState(false)
  return (
    <>
      <Button type="button" variant="outline" className={cn("h-12 shrink-0 rounded-2xl px-4", className)} onClick={() => { setUsed(true); setOpen(true) }} aria-haspopup="dialog">
        <SlidersHorizontal className="size-4" /> {tr({ ar: "تصفية", en: "Filter" })}{active > 0 && <span className="tabular">({num(lang, active)})</span>}
      </Button>
      {used && (
        <FilterDrawerSheet
          open={open}
          onOpenChange={setOpen}
          title={title}
          showLabel={lang === "ar" ? `اعرض ${num(lang, results)}` : `Show ${results}`}
          clearLabel={tr({ ar: "مسح", en: "Clear" })}
          onClear={onClear && active > 0 ? onClear : undefined}
        >
          {children}
        </FilterDrawerSheet>
      )}
    </>
  )
}

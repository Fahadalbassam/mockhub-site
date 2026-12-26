"use client"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useT } from "@/components/providers/lang"
import { ProductList, switcherTrigger, type ProductKey, type SwitcherVariant } from "@/components/shell/product-switcher"

/* The switcher's popover (and the popover library), loaded on the first press. */
export function ProductSwitcherMenu({ current, variant = "grid" }: { current: ProductKey; variant?: SwitcherVariant }) {
  const tr = useT()
  const t = switcherTrigger(variant)
  return (
    <Popover defaultOpen>
      <PopoverTrigger render={<Button variant="ghost" size="icon" className={t.className} aria-label={tr({ ar: "منتجات موك هب", en: "MockHub products" })} />}>
        {t.icon}
      </PopoverTrigger>
      <PopoverContent align={variant === "chevron" ? "start" : "end"} sideOffset={8} className="w-80 max-w-[calc(100vw-1.5rem)] p-2">
        <div className="px-2 pb-2 pt-1 text-xs font-medium text-muted-foreground">{tr({ ar: "حساب واحد لكل منتجات موك هب", en: "One account for every MockHub product" })}</div>
        <ProductList current={current} />
      </PopoverContent>
    </Popover>
  )
}

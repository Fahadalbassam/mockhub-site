"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { ChevronDown, LayoutGrid } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GroupMark, IncubatorMark, JobsMark, SeerahMark, RihlatiMark, PRODUCT_NAMES } from "@/components/brand/logos"
import { useLang, useT } from "@/components/providers/lang"
import { siteUrl, type Site } from "@/lib/sites"
import { cn } from "@/lib/utils"

export type ProductKey = Site | "rihlati"

const ITEMS: { key: ProductKey; href: () => string; mark: typeof GroupMark; line: { ar: string; en: string } }[] = [
  { key: "hub", href: () => siteUrl("hub", "/"), mark: GroupMark, line: { ar: "الرئيسية والمنتجات والاستشارات", en: "Home, products and consulting" } },
  { key: "jobs", href: () => siteUrl("jobs", "/"), mark: JobsMark, line: { ar: "التوظيف والتدريب والقيمة السوقية", en: "Hiring, co-op and market value" } },
  { key: "seerah", href: () => siteUrl("seerah", "/"), mark: SeerahMark, line: { ar: "بطاقة سيرة وستاند موك هب", en: "Seerah card and the MockHub Stand" } },
  { key: "incubator", href: () => siteUrl("incubator", "/"), mark: IncubatorMark, line: { ar: "المشاريع والأبحاث والشركات الناشئة", en: "Projects, research and startups" } },
  { key: "rihlati", href: () => siteUrl("hub", "/rihlati"), mark: RihlatiMark, line: { ar: "رحلات وتجارب سياحية محلية", en: "Local trips and travel experiences" } },
]

/** The MockHub products, with the current one marked. Used in the switcher popover and the phone menu drawer. */
export function ProductList({ current }: { current: ProductKey }) {
  const lang = useLang()
  const tr = useT()
  return (
    <ul className="flex flex-col gap-0.5">
      {ITEMS.map(({ key, href, mark: Mark, line }) => (
        <li key={key}>
          <a
            href={href()}
            aria-current={key === current ? "page" : undefined}
            className={cn("flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted", key === current && "bg-muted")}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
              <Mark className={key === "incubator" ? "h-4 w-8" : "size-6"} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-medium">{PRODUCT_NAMES[key][lang]}{key === current && <span className="ms-2 text-xs font-normal text-muted-foreground">{tr({ ar: "أنت هنا", en: "You're here" })}</span>}</span>
              <span className="truncate text-xs text-muted-foreground">{tr(line)}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

const loadMenu = () => import("@/components/shell/product-switcher-menu")
const ProductSwitcherMenu = dynamic(() => loadMenu().then((m) => m.ProductSwitcherMenu), { ssr: false, loading: () => <SwitcherButton variant="chevron" /> })

export type SwitcherVariant = "grid" | "chevron"

/** The trigger's look: a grid icon (portals, beside the account) or a chevron right after the logo (public top bars). */
export function switcherTrigger(variant: SwitcherVariant) {
  return variant === "chevron"
    ? { className: "group/switch size-9 shrink-0 rounded-full text-ink-soft hover:text-foreground data-popup-open:bg-muted data-popup-open:text-foreground", icon: <ChevronDown className="size-4 transition-transform duration-200 group-data-popup-open/switch:rotate-180" aria-hidden /> }
    : { className: "size-10 rounded-full", icon: <LayoutGrid className="size-5" aria-hidden /> }
}

function SwitcherButton({ variant = "grid", ...props }: React.ComponentProps<"button"> & { variant?: SwitcherVariant }) {
  const tr = useT()
  const t = switcherTrigger(variant)
  return (
    <Button variant="ghost" size="icon" className={t.className} aria-label={tr({ ar: "منتجات موك هب", en: "MockHub products" })} aria-haspopup="dialog" aria-expanded={false} {...props}>
      {t.icon}
    </Button>
  )
}

/** A plain button until the first press; then the popover loads and opens in its place. */
export function ProductSwitcher({ current, variant = "grid" }: { current: ProductKey; variant?: SwitcherVariant }) {
  const [used, setUsed] = React.useState(false)
  if (used) return <ProductSwitcherMenu current={current} variant={variant} />
  return <SwitcherButton variant={variant} onClick={() => setUsed(true)} onPointerEnter={() => void loadMenu()} onFocus={() => void loadMenu()} />
}

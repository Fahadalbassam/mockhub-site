"use client"

import Link from "next/link"
import { GroupMark, IncubatorMark, ProductLogo, PRODUCT_NAMES } from "@/components/brand/logos"
import { ProductSwitcher, type ProductKey } from "@/components/shell/product-switcher"
import { useLang, useT } from "@/components/providers/lang"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"

/*
 * The start of every public top bar: where you are in MockHub, and the way to the other products.
 *
 *   hub:        [MockHub mark  مجموعة موك هب] [⌄]
 *   a product:  [MockHub mark] / [product logo] [⌄]
 *
 * The MockHub mark always leads back to the group (its name slides out on hover); the product logo goes to the product's home;
 * the chevron opens the list of MockHub products (the same list as the phone's "More" drawer).
 * One level deep, so it reads the same in Arabic and English and fits a 360px phone.
 */
export function SiteLockup({ current, className }: { current: ProductKey; className?: string }) {
  const lang = useLang()
  const tr = useT()
  const group = tr(PRODUCT_NAMES.hub)

  if (current === "hub") {
    return (
      <div className={cn("flex min-w-0 shrink-0 items-center gap-0.5", className)}>
        <Link href="/" className="flex min-h-11 items-center gap-3 rounded-lg">
          <GroupMark className="size-9" />
          <span className="text-xl font-semibold">{group}</span>
        </Link>
        <ProductSwitcher current="hub" variant="chevron" />
      </div>
    )
  }

  // Rihlati lives on the hub's own domain; everything else is a subdomain.
  const groupHref = current === "rihlati" ? "/" : siteUrl("hub", "/")
  const GroupLink = current === "rihlati" ? Link : "a"
  return (
    <div className={cn("flex min-w-0 items-center gap-1.5", className)}>
      <GroupLink href={groupHref} className="group/crumb flex min-h-11 shrink-0 items-center gap-0 rounded-lg transition-[gap] duration-300 hover:gap-2 focus-visible:gap-2" aria-label={group} title={group}>
        <GroupMark className="size-7 opacity-80 transition-opacity group-hover/crumb:opacity-100" />
        {/* Only the mark takes space in the bar; the name slides out beside it on hover or keyboard focus. */}
        <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity] duration-300 ease-out group-hover/crumb:grid-cols-[1fr] group-hover/crumb:opacity-100 group-focus-visible/crumb:grid-cols-[1fr] group-focus-visible/crumb:opacity-100 motion-reduce:transition-none" aria-hidden>
          <span className="overflow-hidden whitespace-nowrap text-sm text-ink-soft">{group}</span>
        </span>
      </GroupLink>
      <span className="select-none text-lg font-light text-stone" aria-hidden>/</span>
      <Link href={current === "rihlati" ? "/rihlati" : "/"} className="flex min-h-11 min-w-0 items-center rounded-lg">
        {current === "incubator" ? (
          // The incubator's full name doesn't fit a phone beside the group mark: a shorter name there.
          <span className="inline-flex min-w-0 items-center gap-2 font-semibold">
            <IncubatorMark className="h-6 w-12 shrink-0" />
            <span className="truncate text-[1.05rem] leading-none sm:hidden">{tr({ ar: "حاضنة موك هب", en: "MockHub Incubator" })}</span>
            <span className="hidden truncate text-[1.05rem] leading-none sm:inline">{tr(PRODUCT_NAMES.incubator)}</span>
          </span>
        ) : (
          <ProductLogo product={current} lang={lang} className="min-w-0 gap-2 [&>span:last-child]:truncate" markClassName="size-7" />
        )}
      </Link>
      <ProductSwitcher current={current} variant="chevron" />
    </div>
  )
}

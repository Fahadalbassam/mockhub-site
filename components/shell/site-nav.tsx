"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useT } from "@/components/providers/lang"
import { usePublicPath } from "@/lib/use-public-path"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/*
 * The top bar's navigation (Jobs and the hub): a few top items, some of which open a panel of
 * links with a one-line description each (shadcn's navigation menu, on Base UI).
 * The bar renders as plain links and buttons first; the menu's code loads when the pointer or
 * focus reaches the bar, and swaps in closed, so the press lands on the real trigger. Pressed
 * before that, the menu arrives already open on that group. Nothing disappears while loading.
 */

export type NavLink = { id: string; title: Txt; line?: Txt; href: string; icon?: LucideIcon }
export type NavItem = NavLink | { id: string; title: Txt; links: NavLink[] }
export const isGroup = (i: NavItem): i is Extract<NavItem, { links: NavLink[] }> => "links" in i

export const NAV_TRIGGER = "flex h-10 items-center gap-1 whitespace-nowrap rounded-full px-3 text-[0.95rem] text-ink-soft outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:text-foreground"

/** Is this link the current page? (absolute links to another product never are) */
export function useActive() {
  const path = usePublicPath()
  return (href: string) => {
    if (/^https?:/.test(href) || href.includes("#")) return false
    return href === "/" ? path === "/" : path === href || path.startsWith(href + "/")
  }
}

export function NavAnchor({ href, className, children, ...rest }: { href: string; className?: string; children?: React.ReactNode } & Omit<React.ComponentProps<"a">, "href">) {
  return /^https?:/.test(href) ? <a href={href} className={className} {...rest}>{children}</a> : <Link href={href} className={className} {...rest}>{children}</Link>
}

type Real = typeof import("@/components/shell/site-nav-menu").SiteNavMenu
const loadReal = () => import("@/components/shell/site-nav-menu")

export function SiteNav({ items, label, className }: { items: NavItem[]; label: Txt; className?: string }) {
  const tr = useT()
  const active = useActive()
  const [RealNav, setRealNav] = React.useState<Real | null>(null)
  const [openFirst, setOpenFirst] = React.useState<string | null>(null)
  const load = (open?: string) => {
    if (open) setOpenFirst(open)
    void loadReal().then((m) => setRealNav(() => m.SiteNavMenu))
  }
  if (RealNav) return <RealNav items={items} label={label} className={className} defaultOpen={openFirst} />
  return (
    <nav aria-label={tr(label)} className={cn("flex items-center gap-0.5", className)} onPointerEnter={() => load()} onFocus={() => void loadReal()}>
      {items.map((i) =>
        isGroup(i) ? (
          <button key={i.id} type="button" aria-haspopup="true" aria-expanded={false} onClick={() => load(i.id)} className={cn(NAV_TRIGGER, i.links.some((l) => active(l.href)) && "text-foreground")}>
            {tr(i.title)} <ChevronDown className="size-3.5 opacity-70" aria-hidden />
          </button>
        ) : (
          <NavAnchor key={i.id} href={i.href} aria-current={active(i.href) ? "page" : undefined} className={cn(NAV_TRIGGER, active(i.href) && "text-foreground")}>
            {tr(i.title)}
          </NavAnchor>
        ),
      )}
    </nav>
  )
}

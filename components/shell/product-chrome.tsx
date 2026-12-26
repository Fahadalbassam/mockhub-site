"use client"

import { usePublicPath } from "@/lib/use-public-path"
import Link from "next/link"
import { House, LogIn, type LucideIcon } from "lucide-react"
import { BottomNav } from "@/components/shell/bottom-nav"
import { HubAccountButton } from "@/components/shell/hub-account"
import { LangToggle } from "@/components/shell/lang-toggle"
import { SiteLockup } from "@/components/shell/site-lockup"
import { ThemeToggle } from "@/components/shell/theme-toggle"
import { useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import type { Txt } from "@/lib/i18n"
import { type Site } from "@/lib/sites"
import { cn } from "@/lib/utils"

export type ProductNavItem = { id: string; title: Txt; /** Shorter label for the phone's bottom bar. */ short?: Txt; href: string; icon: LucideIcon }

/** Top bar for Seerah and the Incubator; becomes the bottom navigation on phones and tablets. */
export function ProductTopBar({ site, product, nav, mine }: { site: Site; product: "seerah" | "incubator"; nav: ProductNavItem[]; mine: { title: Txt; href: string; icon: LucideIcon } }) {
  const tr = useT()
  const path = usePublicPath()
  const account = useAccount()
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-background pt-safe">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 sm:px-4 md:px-8 lg:gap-6">
          <SiteLockup current={product} className="min-w-0" />
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <Link key={n.id} href={n.href} className={cn("rounded-full px-3 py-2 text-[0.95rem] text-ink-soft hover:text-foreground", path === n.href && "bg-muted text-foreground")}>{tr(n.title)}</Link>
            ))}
          </nav>
          <div className="ms-auto flex shrink-0 items-center gap-1.5">
            {account && <Link href={mine.href} className="hidden min-h-10 items-center rounded-full px-3 text-sm hover:bg-muted lg:flex">{tr(mine.title)}</Link>}
            <ThemeToggle className="hidden size-10 rounded-full sm:inline-flex" />
            <LangToggle className="h-10" />
            <span className="hidden lg:contents"><HubAccountButton /></span>
          </div>
        </div>
      </header>
      <BottomNav
        current={site}
        items={[{ id: "home", title: { ar: "الرئيسية", en: "Home" }, href: "/", icon: House, exact: true }, ...nav.slice(0, 3)]}
        action={account ? { title: mine.title, href: mine.href, icon: mine.icon } : { title: { ar: "تسجيل الدخول", en: "Sign in" }, short: { ar: "الدخول", en: "Sign in" }, href: "/signin", icon: LogIn }}
        more={[{ items: [...nav, { id: "mine", title: mine.title, href: mine.href, icon: mine.icon }] }]}
      />
    </>
  )
}

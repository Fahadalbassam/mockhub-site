"use client"

import { usePublicPath } from "@/lib/use-public-path"
import { BriefcaseBusiness, GraduationCap, Handshake, House, LayoutDashboard, LogIn, Mail, UsersRound } from "lucide-react"
import * as React from "react"
import { BottomNav } from "@/components/shell/bottom-nav"
import { HubAccountButton } from "@/components/shell/hub-account"
import { LangToggle } from "@/components/shell/lang-toggle"
import { ThemeToggle } from "@/components/shell/theme-toggle"
import { ProductList } from "@/components/shell/product-switcher"
import { SiteLockup } from "@/components/shell/site-lockup"
import { useT } from "@/components/providers/lang"
import { siteUrl } from "@/lib/sites"
import { useAccount } from "@/lib/account"
import { portalUrl } from "@/lib/portal-nav"
import { SiteNav, isGroup } from "@/components/shell/site-nav"
import { HUB_NAV_ITEMS } from "@/lib/nav"

export const HUB_NAV = [
  { id: "about", title: { ar: "عن موك هب", en: "About MockHub" }, short: { ar: "عن موك هب", en: "About" }, href: "/about", icon: UsersRound },
  { id: "home", title: { ar: "الرئيسية", en: "Home" }, href: "/", icon: House },
  { id: "consulting", title: { ar: "الاستشارات", en: "Consulting" }, href: "/#consulting", icon: Handshake },
  { id: "universities", title: { ar: "الجامعات", en: "Universities" }, href: siteUrl("jobs", "/#universities"), icon: GraduationCap },
  { id: "investors", title: { ar: "المستثمرون", en: "Investors" }, href: "/investors", icon: BriefcaseBusiness },
]


/** Pages on the phone's bottom bar; the More drawer lists only the rest. */
const ON_BAR = new Set(["home", "about", "consulting", "investors"])

/** Hub top bar; on phones and tablets it becomes the bottom navigation. */
export function HubTopBar() {
  const tr = useT()
  const path = usePublicPath()
  const account = useAccount()
  return (
    <>
      <header className="relative z-20 mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-3 px-5 pt-safe sm:gap-6 md:px-10">
        <SiteLockup current={path === "/rihlati" ? "rihlati" : "hub"} />
        <SiteNav items={HUB_NAV_ITEMS} label={{ ar: "أقسام الموقع", en: "Site sections" }} className="hidden lg:flex" />
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden size-11 rounded-full sm:inline-flex" />
          <LangToggle />
          <span className="hidden lg:contents">
            <HubAccountButton />
          </span>
        </div>
      </header>
      <BottomNav
        items={[
          { id: "home", title: { ar: "الرئيسية", en: "Home" }, href: "/", icon: House, exact: true },
          ...HUB_NAV.filter((i) => i.id !== "home" && ON_BAR.has(i.id)),
        ]}
        action={account ? { title: { ar: "مساحتي", en: "My workspace" }, short: { ar: "مساحتي", en: "Workspace" }, href: portalUrl(account.role), icon: LayoutDashboard } : { title: { ar: "تسجيل الدخول", en: "Sign in" }, short: { ar: "الدخول", en: "Sign in" }, href: "/signin", icon: LogIn }}
        extra={
          <div className="flex flex-col gap-1">
            <div className="px-2 text-xs font-medium text-muted-foreground">{tr({ ar: "منتجات موك هب", en: "MockHub products" })}</div>
            <ProductList current={path === "/rihlati" ? "rihlati" : "hub"} />
          </div>
        }
        more={[
          ...HUB_NAV_ITEMS.filter(isGroup).map((g) => ({ title: g.title, items: g.links.filter((l) => !ON_BAR.has(l.id)).map((l) => ({ id: l.id, title: l.title, href: l.href, icon: l.icon })) })),
          {
            items: [
              // Only what the bar doesn't already show (Home, About, Consulting and Investors are on it).
              { id: "contact", title: { ar: "تواصل معنا", en: "Contact" }, href: "/contact", icon: Mail },
            ],
          },
        ]}
      />
    </>
  )
}

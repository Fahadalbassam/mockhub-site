"use client"

import { BarChart3, Briefcase, House, LogIn, Newspaper, Search, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BottomNav } from "@/components/shell/bottom-nav"
import { HubAccountButton } from "@/components/shell/hub-account"
import { LangToggle } from "@/components/shell/lang-toggle"
import { SiteLockup } from "@/components/shell/site-lockup"
import { SearchField, useSearch } from "@/components/shell/search"
import { useT } from "@/components/providers/lang"
import { portalForRole, portalSite } from "@/lib/routes"
import { SiteNav, isGroup } from "@/components/shell/site-nav"
import { JOBS_NAV } from "@/lib/nav"
import { portalUrl } from "@/lib/portal-nav"
import { useAccount } from "@/lib/account"

export function JobsTopBar() {
  const tr = useT()
  const { open } = useSearch()
  const account = useAccount()
  return (
    <>
      <header className="sticky top-0 z-30 border-b bg-background pt-safe">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-3 sm:px-4 md:px-8 lg:px-5 xl:gap-4 xl:px-8">
          <SiteLockup current="jobs" className="lg:shrink-0" />
          <SiteNav items={JOBS_NAV} label={{ ar: "أقسام وظائف موك هب", en: "MockHub Jobs sections" }} className="hidden lg:flex" />
          <div className="ms-auto flex items-center gap-1.5">
            <SearchField className="hidden w-56 xl:flex" />
            <Button variant="ghost" size="icon" className="size-10 rounded-full xl:hidden" onClick={open} aria-label={tr({ ar: "البحث", en: "Search" })}>
              <Search className="size-5" />
            </Button>
            <LangToggle className="h-10" />
            <span className="hidden lg:contents"><HubAccountButton /></span>
          </div>
        </div>
      </header>
      <BottomNav
        current="jobs"
        items={[
          { id: "home", title: { ar: "الرئيسية", en: "Home" }, href: "/", icon: House, exact: true },
          { id: "jobs", title: { ar: "الوظائف", en: "Jobs" }, href: "/jobs", icon: Briefcase },
          { id: "feed", title: { ar: "المستجدات", en: "Feed" }, href: "/feed", icon: Newspaper },
          { id: "market", title: { ar: "السوق", en: "Market" }, href: "/market", icon: BarChart3 },
        ]}
        action={account ? { title: { ar: "مساحتي", en: "My workspace" }, short: { ar: "مساحتي", en: "Workspace" }, href: portalSite(portalForRole(account.role)) === "jobs" ? portalForRole(account.role).base : portalUrl(account.role), icon: UsersRound } : { title: { ar: "تسجيل الدخول", en: "Sign in" }, short: { ar: "الدخول", en: "Sign in" }, href: "/signin", icon: LogIn }}
        more={JOBS_NAV.filter(isGroup).map((g) => ({ title: g.title, items: g.links.map((l) => ({ id: l.id, title: l.title, href: l.href, icon: l.icon })) }))}
      />
    </>
  )
}

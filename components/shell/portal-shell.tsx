"use client"

import { usePublicPath } from "@/lib/use-public-path"
import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MessagesSquare } from "lucide-react"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { PortalSidebar } from "@/components/shell/portal-sidebar"
import { PortalBreadcrumbs } from "@/components/shell/portal-breadcrumbs"
import { CrumbProvider } from "@/components/shell/crumbs"
import { ImmersiveProvider, useCollapsedTitle, useIsImmersive } from "@/components/shell/phone-chrome"
import { SearchField, SearchProvider, useSearch } from "@/components/shell/search"
import { NotificationCentre } from "@/components/shell/notifications"
import { ProductSwitcher } from "@/components/shell/product-switcher"
import { AccountMenu } from "@/components/shell/account-menu"
import { BottomNav, type BottomItem, type MoreGroup } from "@/components/shell/bottom-nav"
import { useT } from "@/components/providers/lang"
import { useAccount, type Account } from "@/lib/account"
import { CONVERSATIONS } from "@/lib/data"
import { flatten, navFor, portalForPath, portalForRole, portalSite, type Portal, type Role } from "@/lib/routes"
import { hrefFromHere } from "@/lib/portal-nav"
import { goToSite } from "@/lib/handoff"
import { siteUrl } from "@/lib/sites"
import { Search } from "lucide-react"
import { GroupMark, JobsMark } from "@/components/brand/logos"
import { RouteFade } from "@/components/shell/route-fade"
import { WelcomeBanner } from "@/components/portal/welcome-banner"
import dynamic from "next/dynamic"
import { AssistantButton } from "@/components/assistant/assistant-button"

/** The assistant panel (and its Motion) loads the first time it opens. */
const CareerAssistant = dynamic(() => import("@/components/assistant/career-assistant").then((m) => m.CareerAssistant), { ssr: false })
import { cn } from "@/lib/utils"

/** Which leaf pages sit on the phone's bottom bar, per portal. */
const BOTTOM: Record<Portal["id"], string[]> = {
  me: ["me-home", "me-jobs", "me-mv", "me-messages"],
  company: ["co-home", "co-applicants", "co-talent", "co-messages"],
  university: ["un-home", "un-students", "un-verify", "un-messages"],
  supervisor: ["fa-home", "fa-logs", "fa-visits", "fa-messages"],
  investor: ["in-home", "in-portfolio", "in-docs", "in-messages"],
}

function bottomFor(portal: Portal, role: Role) {
  const pages = flatten(navFor(portal, role))
  const items: BottomItem[] = BOTTOM[portal.id]
    .map((id) => pages.find((p) => p.node.id === id))
    .filter(Boolean)
    .map((p) => ({ id: p!.node.id, title: p!.node.short ?? p!.node.title, href: p!.node.href!, icon: p!.node.icon!, exact: p!.node.href === portal.base, also: p!.node.also }))
  const more: MoreGroup[] = []
  const loose: MoreGroup = { items: [] }
  for (const n of navFor(portal, role).filter((x) => !x.hidden)) {
    if (n.children) more.push({ title: n.title, items: n.children.map((c) => ({ id: c.id, title: c.title, href: c.href!, icon: c.icon })) })
    else if (n.href) loose.items.push({ id: n.id, title: n.title, href: n.href, icon: n.icon })
  }
  return { items, more: [loose, ...more] }
}

function action(portal: Portal, role: Role) {
  if (role === "student") return { title: { ar: "سجل أسبوعي جديد", en: "New weekly log" }, href: "/me/coop?log=new" }
  return { title: portal.action.title, href: portal.action.href }
}

function TopBar({ portal, role, onAssistant, assistantOpen }: { portal: Portal; role: Role; onAssistant: () => void; assistantOpen: boolean }) {
  const tr = useT()
  const path = usePublicPath()
  const { open } = useSearch()
  const unread = CONVERSATIONS.reduce((n, c) => n + c.unread, 0)
  // Phones: the page's large title moves up here once it scrolls away.
  const title = useCollapsedTitle(path)
  const immersive = useIsImmersive()
  return (
    <header className={cn("sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background px-3 pt-safe md:px-5", immersive && "max-lg:hidden")}>
      <SidebarTrigger className="hidden size-10 lg:inline-flex" />
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {/* Phones and tablets: MockHub's mark (to the group) / this product's mark (to this workspace's home), marks only, like the public bars. */}
        <span className={cn("flex shrink-0 items-center gap-1 lg:hidden", title && "max-sm:hidden")}>
          {portalSite(portal) === "hub" ? (
            <Link href={portal.base} className="flex size-10 items-center justify-center pointer-coarse:size-11" aria-label={tr({ ar: "مجموعة موك هب", en: "MockHub Group" })}>
              <GroupMark className="size-7" />
            </Link>
          ) : (
            <>
              <a href={siteUrl("hub", "/")} className="flex size-10 items-center justify-center pointer-coarse:size-11" aria-label={tr({ ar: "مجموعة موك هب", en: "MockHub Group" })} title={tr({ ar: "مجموعة موك هب", en: "MockHub Group" })}>
                <GroupMark className="size-7 opacity-80" />
              </a>
              <span className="select-none text-lg font-light text-stone" aria-hidden>/</span>
              <Link href={portal.base} className="flex size-10 items-center justify-center pointer-coarse:size-11" aria-label={tr({ ar: "وظائف موك هب", en: "MockHub Jobs" })} title={tr({ ar: "وظائف موك هب", en: "MockHub Jobs" })}>
                <JobsMark className="size-7" />
              </Link>
            </>
          )}
        </span>
        <PortalBreadcrumbs portal={portal} compact={!!title} />
        <span
          aria-hidden={!title}
          className={cn(
            "min-w-0 flex-1 truncate text-[0.95rem] font-semibold transition-opacity duration-200 motion-reduce:transition-none lg:hidden",
            title ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          {title}
        </span>
      </div>
      {role !== "investor" && <AssistantButton onOpen={onAssistant} open={assistantOpen} className="hidden md:inline-flex" />}
      <SearchField className="hidden w-64 md:flex xl:w-80" />
      <Button variant="ghost" size="icon" className="size-10 rounded-full pointer-coarse:size-11 md:hidden" onClick={open} aria-label={tr({ ar: "البحث", en: "Search" })}>
        <Search className="size-5" />
      </Button>
      {role !== "investor" && <AssistantButton compact onOpen={onAssistant} open={assistantOpen} className="md:hidden" />}
      <Button
        variant="ghost"
        size="icon"
        className="relative hidden size-10 rounded-full pointer-coarse:size-11 sm:inline-flex"
        render={<Link href={`${portal.base}/messages`} />}
        aria-label={tr({ ar: "الرسائل", en: "Messages" })}
      >
        <MessagesSquare className="size-5" />
        {unread > 0 && <span className="absolute end-2.5 top-2.5 size-2 rounded-full bg-foreground ring-2 ring-background" aria-hidden />}
      </Button>
      <NotificationCentre role={role} />
      <span className="hidden sm:contents">
        <ProductSwitcher current={portalSite(portal) === "hub" ? "hub" : "jobs"} />
      </span>
      <AccountMenu />
    </header>
  )
}

/** Signed-in skeleton shared by every role. */
export function PortalShell({ children, defaultOpen = true }: { children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <ImmersiveProvider>
      <Shell defaultOpen={defaultOpen}>{children}</Shell>
    </ImmersiveProvider>
  )
}

function Shell({ children, defaultOpen }: { children: React.ReactNode; defaultOpen: boolean }) {
  const immersive = useIsImmersive()
  const path = usePublicPath()
  const router = useRouter()
  const account = useAccount()
  const pathPortal = portalForPath(path) ?? portalForRole("individual")
  const role: Role = account && pathPortal.roles.includes(account.role) ? account.role : pathPortal.roles[0]

  React.useEffect(() => {
    if (account === null) router.replace(`/signin?next=${encodeURIComponent(path)}`)
    else if (account && !account.onboarded) {
      // Onboarding runs on this product (Jobs, or the hub for investors) and returns here afterwards.
      router.replace(`/welcome?next=${encodeURIComponent(path + window.location.search)}`)
    } else if (account && !pathPortal.roles.includes(account.role)) {
      // Nobody stays on another role's workspace: off to their own (another product for investors).
      const href = hrefFromHere(portalForRole(account.role).base)
      if (/^https?:\/\//.test(href)) goToSite(href)
      else router.replace(href)
    }
  }, [account, path, pathPortal, router])

  const [assistant, setAssistant] = React.useState(false)
  // Keep the panel mounted after first use, so it can animate closed and reopen quickly.
  const [assistantUsed, setAssistantUsed] = React.useState(false)
  React.useEffect(() => {
    if (assistant) setAssistantUsed(true)
  }, [assistant])
  const { items, more: pages } = bottomFor(pathPortal, role)
  const showAssistant = role !== "investor"
  const more: MoreGroup[] = pages
  const placeholder: Account = { email: "", name: "", role, onboarded: true, answers: {}, checklist: [], saved: [], read: [], created: 0 }

  return (
    <SearchProvider>
      <CrumbProvider>
        <SidebarProvider defaultOpen={defaultOpen} className="min-h-dvh">
          <span className="hidden lg:contents">
            <PortalSidebar portal={pathPortal} account={account ?? placeholder} />
          </span>
          <SidebarInset className="min-w-0 bg-background">
            <TopBar portal={pathPortal} role={role} onAssistant={() => setAssistant((o) => !o)} assistantOpen={assistant} />
            <RouteFade className="flex-1 px-4 pb-[calc(var(--bottom-nav-h,6rem)+1.5rem)] pt-5 md:px-8 md:pt-8 lg:pb-12">
              {path === pathPortal.base && <WelcomeBanner />}
              {children}
            </RouteFade>
          </SidebarInset>
          {/* An open chat on a phone is a screen of its own: no bottom navigation under it. */}
          <div className={immersive ? "max-lg:hidden" : "contents"}>
            <BottomNav items={items} more={more} action={action(pathPortal, role)} current={portalSite(pathPortal) === "hub" ? "hub" : "jobs"} onAssistant={showAssistant ? () => setAssistant(true) : undefined} />
          </div>
          {showAssistant && (assistant || assistantUsed) && <CareerAssistant open={assistant} onOpenChange={setAssistant} role={role} />}
        </SidebarProvider>
      </CrumbProvider>
    </SearchProvider>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import {
  Activity, BadgeCheck, BarChart3, Briefcase, Building2, ChevronDown, ClipboardList, CreditCard, Database, FileClock, Flag, GraduationCap,
  Handshake, Hexagon, LayoutDashboard, LifeBuoy, LineChart, Megaphone, Settings, Tags, UsersRound, WalletCards,
} from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { useLang, useT } from "@/components/providers/lang"
import { usePublicPath } from "@/lib/use-public-path"
import { canSee, type AdminSection, type StaffRole } from "@/lib/data/admin-roles"
import { num, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** Keys of the queues that wait on staff (lib/server/admin-queues.ts → waitingCounts). */
export type NavCounts = Partial<Record<"verification" | "moderation" | "investors" | "consulting" | "support" | "message-reports", number>>

type NavItem = { href: string; section: AdminSection; icon: typeof LayoutDashboard; title: Txt; count?: keyof NavCounts }
type NavGroup = { id: string; title?: Txt; items: NavItem[] }

export const ADMIN_NAV: NavGroup[] = [
  { id: "overview", items: [{ href: "/", section: "overview", icon: LayoutDashboard, title: { ar: "نظرة عامة", en: "Overview" } }] },
  {
    id: "waiting", title: { ar: "قرارات بانتظارك", en: "Waiting on you" },
    items: [
      { href: "/verification", section: "verification", icon: BadgeCheck, title: { ar: "طابور التوثيق", en: "Verification queue" }, count: "verification" },
      { href: "/moderation", section: "moderation", icon: Briefcase, title: { ar: "الوظائف والبلاغات", en: "Jobs and reports" }, count: "moderation" },
      { href: "/investors", section: "investors", icon: WalletCards, title: { ar: "المستثمرون", en: "Investor pipeline" }, count: "investors" },
      { href: "/consulting", section: "consulting", icon: Handshake, title: { ar: "طلبات الاستشارة", en: "Consulting requests" }, count: "consulting" },
    ],
  },
  {
    id: "accounts", title: { ar: "الحسابات", en: "Accounts" },
    items: [
      { href: "/people", section: "people", icon: UsersRound, title: { ar: "الأشخاص", en: "People" } },
      { href: "/companies", section: "companies", icon: Building2, title: { ar: "المنشآت", en: "Companies" } },
      { href: "/universities", section: "universities", icon: GraduationCap, title: { ar: "الجامعات", en: "Universities" } },
    ],
  },
  {
    id: "conversations", title: { ar: "المحادثات", en: "Conversations" },
    items: [
      { href: "/support", section: "support", icon: LifeBuoy, title: { ar: "صندوق الدعم", en: "Support inbox" }, count: "support" },
      { href: "/message-reports", section: "message-reports", icon: Flag, title: { ar: "رسائل مُبلَّغ عنها", en: "Reported messages" }, count: "message-reports" },
    ],
  },
  {
    id: "products", title: { ar: "المنتجات", en: "Products" },
    items: [
      { href: "/orders", section: "orders", icon: CreditCard, title: { ar: "طلبات سيرة", en: "Seerah orders" } },
      { href: "/incubator", section: "incubator", icon: Hexagon, title: { ar: "طلبات الحاضنة", en: "Incubator applications" } },
    ],
  },
  {
    id: "data", title: { ar: "البيانات", en: "Data" },
    items: [
      { href: "/market-data", section: "market-data", icon: LineChart, title: { ar: "بيانات السوق", en: "Market data" } },
      { href: "/data-quality", section: "data-quality", icon: Database, title: { ar: "جودة بيانات الجامعات", en: "University data quality" } },
      { href: "/placements", section: "placements", icon: ClipboardList, title: { ar: "التوظيف والتدريب", en: "Hiring and training" } },
      { href: "/categories", section: "categories", icon: Tags, title: { ar: "التصنيفات", en: "Categories" } },
    ],
  },
  {
    id: "outreach", title: { ar: "التواصل", en: "Outreach" },
    items: [{ href: "/announcements", section: "announcements", icon: Megaphone, title: { ar: "الإعلانات", en: "Announcements" } }],
  },
  {
    id: "system", title: { ar: "النظام", en: "System" },
    items: [
      { href: "/events", section: "events", icon: Activity, title: { ar: "النشاط المباشر", en: "Live activity" } },
      { href: "/reports", section: "reports", icon: BarChart3, title: { ar: "التقارير", en: "Reports" } },
      { href: "/audit", section: "audit", icon: FileClock, title: { ar: "سجل التدقيق", en: "Audit log" } },
      { href: "/settings", section: "settings", icon: Settings, title: { ar: "الإعدادات", en: "Settings" } },
    ],
  },
]

/** The groups this role can open, each with only its items; empty groups are left out. */
function visible(role: StaffRole): NavGroup[] {
  return ADMIN_NAV.map((g) => ({ ...g, items: g.items.filter((i) => canSee(role, i.section)) })).filter((g) => g.items.length > 0)
}

/* Which groups are folded, remembered in this browser. */
const STORE_KEY = "mockhub_admin_nav"
const listeners = new Set<() => void>()

function subscribe(cb: () => void) {
  listeners.add(cb)
  window.addEventListener("storage", cb)
  return () => {
    listeners.delete(cb)
    window.removeEventListener("storage", cb)
  }
}

function readFolded(): string {
  try {
    return localStorage.getItem(STORE_KEY) ?? "{}"
  } catch {
    return "{}"
  }
}

function setFolded(id: string, folded: boolean) {
  let current: Record<string, boolean> = {}
  try {
    current = JSON.parse(readFolded()) as Record<string, boolean>
  } catch {
    /* start over */
  }
  current[id] = folded
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(current))
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  listeners.forEach((l) => l())
}

function useFolded(): Record<string, boolean> {
  const raw = React.useSyncExternalStore(subscribe, readFolded, () => "{}")
  return React.useMemo(() => {
    try {
      return JSON.parse(raw) as Record<string, boolean>
    } catch {
      return {}
    }
  }, [raw])
}

function Count({ n, inverted }: { n: number; inverted?: boolean }) {
  const lang = useLang()
  const tr = useT()
  if (!n) return null
  return (
    <span className={cn("ms-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-medium tabular", inverted ? "bg-background text-foreground" : "bg-foreground text-background")}>
      {num(lang, n)}
      <span className="sr-only"> {tr({ ar: "بانتظار قرار", en: "waiting" })}</span>
    </span>
  )
}

export function AdminNav({ role, counts = {} }: { role: StaffRole; counts?: NavCounts }) {
  const tr = useT()
  const path = usePublicPath()
  const groups = visible(role)
  const folded = useFolded()
  const isOn = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"))
  const countOf = (i: NavItem) => (i.count ? (counts[i.count] ?? 0) : 0)

  const link = (i: NavItem) => {
    const on = isOn(i.href)
    return (
      <Link
        key={i.href}
        href={i.href}
        aria-current={on ? "page" : undefined}
        className={cn(
          "flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors",
          on ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-hover/60 hover:text-sidebar-foreground",
        )}
      >
        <i.icon className="size-4 shrink-0" />
        <span className="min-w-0 truncate">{tr(i.title)}</span>
        <Count n={countOf(i)} />
      </Link>
    )
  }

  return (
    <>
      <nav aria-label={tr({ ar: "أقسام الإدارة", en: "Admin sections" })} className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 flex-col gap-1 overflow-y-auto overscroll-contain border-e bg-sidebar p-3 lg:flex">
        {groups.map((g) => {
          if (!g.title) return <div key={g.id} className="flex flex-col gap-0.5">{g.items.map(link)}</div>
          const open = !folded[g.id]
          const waiting = g.items.reduce((n, i) => n + countOf(i), 0)
          return (
            <Collapsible key={g.id} open={open} onOpenChange={(o) => setFolded(g.id, !o)} className="flex flex-col">
              <CollapsibleTrigger
                className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 text-start text-xs font-medium text-sidebar-foreground/70 outline-none transition-colors hover:bg-sidebar-hover/60 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring [&[data-panel-open]>svg]:rotate-180"
              >
                <span className="truncate">{tr(g.title)}</span>
                {!open && <Count n={waiting} />}
                <ChevronDown className={cn("size-4 shrink-0 transition-transform", open || !waiting ? "ms-auto" : "")} aria-hidden />
              </CollapsibleTrigger>
              <CollapsibleContent className="flex flex-col gap-0.5">{g.items.map(link)}</CollapsibleContent>
            </Collapsible>
          )
        })}
      </nav>

      {/* Phones and tablets: the same groups in one scrolling row, each group introduced by its name. */}
      <nav aria-label={tr({ ar: "أقسام الإدارة", en: "Admin sections" })} className="relative flex items-center gap-1.5 overflow-x-auto border-b px-4 py-2 [scrollbar-width:none] lg:hidden">
        {groups.map((g) => (
          <div key={g.id} role="group" aria-label={g.title ? tr(g.title) : undefined} className="flex shrink-0 items-center gap-1.5">
            {g.title && <span className="ps-2 pe-0.5 text-xs text-muted-foreground">{tr(g.title)}</span>}
            {g.items.map((i) => {
              const on = isOn(i.href)
              return (
                <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={cn("flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm", on ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>
                  {tr(i.title)}
                  <Count n={countOf(i)} inverted={on} />
                </Link>
              )
            })}
          </div>
        ))}
      </nav>
    </>
  )
}

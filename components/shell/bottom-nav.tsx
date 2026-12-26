"use client"

import { usePublicPath } from "@/lib/use-public-path"
import * as React from "react"
import Link from "next/link"
import { Ellipsis, Plus } from "lucide-react"
import dynamic from "next/dynamic"
import { useT } from "@/components/providers/lang"
import type { Txt } from "@/lib/i18n"
import { useAccount } from "@/lib/account"
import { actionFor, portalForPath } from "@/lib/routes"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useKeyboardOpen } from "@/lib/use-keyboard-open"
import type { ProductKey } from "@/components/shell/product-switcher"
import { setBottomNavSlot } from "@/components/shell/bottom-nav-slot"

/* The "More" drawer (and the drawer library) loads the first time it opens. */
const MoreDrawer = dynamic(() => import("@/components/shell/bottom-nav-drawer").then((m) => m.MoreDrawer), { ssr: false })

export type BottomItem = { id: string; title: Txt; /** Shorter label for the bar, when the title is long. */ short?: Txt; href: string; icon: LucideIcon; exact?: boolean; /** Other paths that keep this tab current. */ also?: string[] }
export type MoreGroup = { title?: Txt; items: { id: string; title: Txt; href?: string; icon?: LucideIcon; onSelect?: () => void }[] }

/** Hides labels while scrolling down, brings them back on scroll up. */
function useCompact() {
  const [compact, setCompact] = React.useState(false)
  React.useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setCompact(y > last && y > 80)
      last = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return compact
}

/**
 * Publishes the bar's real height (safe area and any slot row included) as
 * --bottom-nav-h on the root, so toasts and sticky bars sit exactly on top of
 * it. 0px where the bar is hidden (lg and up) or absent.
 */
function useNavHeight(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const set = () => root.style.setProperty("--bottom-nav-h", `${el.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty("--bottom-nav-h")
    }
  }, [ref])
}

/**
 * App-like bottom navigation for phones and tablets: four destinations,
 * the role's main action and "More". Same behaviour as animate-ui's.
 */
export function BottomNav({
  items: allItems,
  more,
  action: given,
  extra,
  current,
  onAssistant,
  className,
}: {
  items: BottomItem[]
  more: MoreGroup[]
  /** Shown at the end of the menu drawer (the hub puts the MockHub products there). */
  extra?: React.ReactNode
  /** The product this bar belongs to; the drawer ends with the MockHub products, this one marked. */
  current?: ProductKey
  action?: { title: Txt; short?: Txt; href: string; icon?: LucideIcon }
  /** Opens the career assistant (signed-in workspaces); the drawer shows it beside language and appearance. */
  onAssistant?: () => void
  className?: string
}) {
  const path = usePublicPath()
  const tr = useT()
  const compact = useCompact()
  const [open, setOpen] = React.useState(false)
  const [used, setUsed] = React.useState(false)
  const navRef = React.useRef<HTMLElement>(null)
  useNavHeight(navRef)
  // Never above the keyboard: while it is open the bar steps aside (and --bottom-nav-h drops to 0).
  const keyboard = useKeyboardOpen()
  const account = useAccount()
  // Inside a portal, the main action follows the signed-in role (lib/routes `actionFor`).
  const portal = portalForPath(path)
  const action = given && portal && account && portal.roles.includes(account.role) && given.href.startsWith(portal.base) ? actionFor(portal, account.role) : given
  // A tab that goes where the main action goes would be a duplicate; the action takes its place.
  const actionPath = action?.href.split("?")[0]
  const items = allItems.filter((i) => i.href !== actionPath)
  const actionActive = !!actionPath && actionPath !== portal?.base && (path === actionPath || path.startsWith(actionPath + "/"))
  const active = (i: BottomItem) => (i.exact ? path === i.href || !!i.also?.includes(path) : path === i.href || path.startsWith(i.href + "/"))
  const ActionIcon = action?.icon ?? Plus

  const cell = (content: React.ReactNode, key: string) => <li key={key} className="flex flex-1 justify-center">{content}</li>

  const left = items.slice(0, 2)
  const right = items.slice(2, 4)
  const tab = (i: BottomItem) =>
    cell(
      <Link
        href={i.href}
        aria-current={active(i) ? "page" : undefined}
        className={cn(
          "flex min-h-12 min-w-14 max-[359px]:min-w-0 max-[359px]:px-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[0.7rem] transition-colors",
          active(i) ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active(i) && "bg-secondary text-secondary-foreground")}>
          <i.icon className="size-5" aria-hidden />
        </span>
        <span className={cn("max-w-16 truncate leading-none transition-all duration-200", compact ? "h-0 opacity-0" : "h-3 opacity-100")}>{tr(i.short ?? i.title)}</span>
      </Link>,
      i.id,
    )

  return (
    <>
      <nav
        ref={navRef}
        aria-label={tr({ ar: "التنقل الرئيسي", en: "Main navigation" })}
        data-keyboard={keyboard || undefined}
        className={cn("fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-safe lg:hidden", keyboard && "hidden", className)}
      >
        {/* A page's own row (e.g. Apply on a job) sits here, on the same surface as the tabs. */}
        <div ref={setBottomNavSlot} className="border-b px-4 py-2 empty:hidden" />
        <ul className="mx-auto flex max-w-xl items-center px-2 pt-1.5 pb-1.5">
          {left.map(tab)}
          {action &&
            cell(
              <Link
                href={action.href}
                aria-current={actionActive ? "page" : undefined}
                className={cn(
                  "flex min-h-12 min-w-14 max-[359px]:min-w-0 max-[359px]:px-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[0.7rem] transition-colors",
                  actionActive ? "text-foreground" : "text-ink-soft",
                )}
              >
                {/* The role's main action: a tab like the others, its icon in an outlined pill so it reads as the one to start with. */}
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full border border-foreground/25 transition-colors", actionActive && "border-transparent bg-secondary text-secondary-foreground")}>
                  <ActionIcon className="size-5" aria-hidden />
                </span>
                <span className={cn("max-w-16 truncate leading-none transition-all duration-200", compact ? "h-0 opacity-0" : "h-3 opacity-100")}>{tr(action.short ?? action.title)}</span>
              </Link>,
              "action",
            )}
          {right.map(tab)}
          {cell(
            <button
              type="button"
              onClick={() => {
                setUsed(true)
                setOpen(true)
              }}
              onPointerDown={() => void import("@/components/shell/bottom-nav-drawer")}
              className="flex min-h-12 min-w-14 max-[359px]:min-w-0 max-[359px]:px-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[0.7rem] text-muted-foreground"
            >
              <span className="flex h-7 w-12 items-center justify-center rounded-full">
                <Ellipsis className="size-5" aria-hidden />
              </span>
              <span className={cn("leading-none transition-all duration-200", compact ? "h-0 opacity-0" : "h-3 opacity-100")}>{tr({ ar: "المزيد", en: "More" })}</span>
            </button>,
            "more",
          )}
        </ul>
      </nav>
      {used && <MoreDrawer open={open} onOpenChange={setOpen} more={more} extra={extra} current={current} path={path} onAssistant={onAssistant} />}
    </>
  )
}

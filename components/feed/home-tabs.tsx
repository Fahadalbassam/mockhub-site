"use client"

import Link from "next/link"
import { usePublicPath } from "@/lib/use-public-path"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/**
 * Home has two views: Today (what needs you) and the feed (المستجدات). The switch sits under the
 * page header on both, so the feed costs no menu item and no slot in the phone's bottom bar.
 */
export function HomeTabs({ base, className }: { base: "/me" | "/company" | "/university"; className?: string }) {
  const tr = useT()
  const path = usePublicPath()
  const feed = `${base}/feed`
  const tab = (href: string, label: string) => {
    const on = path === href
    return (
      <Link href={href} aria-current={on ? "page" : undefined} className={cn("flex h-10 flex-1 items-center justify-center rounded-full px-6 text-[0.95rem] whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:flex-none", on ? "bg-card font-medium text-foreground shadow-[0_0_0_1px_var(--border)]" : "text-muted-foreground hover:text-foreground")}>
        {label}
      </Link>
    )
  }
  return (
    <nav aria-label={tr({ ar: "عرض الرئيسية", en: "Home views" })} className={cn("flex rounded-full bg-muted p-1 sm:inline-flex sm:self-start", className)}>
      {tab(base, tr({ ar: "اليوم", en: "Today" }))}
      {tab(feed, tr({ ar: "المستجدات", en: "Feed" }))}
    </nav>
  )
}

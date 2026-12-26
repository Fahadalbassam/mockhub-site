"use client"

import * as React from "react"
import Link from "next/link"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { useIsMobile } from "@/hooks/use-mobile"
import { useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { ago, NOTICES, type Notice } from "@/lib/data"
import type { Role } from "@/lib/routes"
import { cn } from "@/lib/utils"

function noticesFor(role: Role): Notice[] {
  return NOTICES[role] ?? []
}

function List({ items, onPick }: { items: Notice[]; onPick: () => void }) {
  const tr = useT()
  const account = useAccount()
  const [filter, setFilter] = React.useState<string>("all")
  const kinds = [...new Map(items.map((n) => [n.kind.en, n.kind])).values()]
  const shown = items.filter((n) => filter === "all" || n.kind.en === filter)
  const today = shown.filter((n) => n.days === 0)
  const earlier = shown.filter((n) => n.days > 0)
  const isUnread = (n: Notice) => n.unread && !account?.read.includes(n.id)

  const section = (label: string, list: Notice[]) =>
    list.length > 0 && (
      <div className="flex flex-col">
        <div className="px-4 pb-1 pt-3 text-xs font-medium text-muted-foreground">{label}</div>
        {list.map((n) => (
          <Link
            key={n.id}
            href={n.href}
            onClick={() => {
              updateAccount((a) => ({ read: [...new Set([...a.read, n.id])] }))
              onPick()
            }}
            className="flex min-h-14 gap-3 px-4 py-2.5 transition-colors hover:bg-muted"
          >
            <span className={cn("mt-2 size-2 shrink-0 rounded-full", isUnread(n) ? "bg-foreground" : "bg-transparent")} aria-hidden />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className={cn("text-sm leading-snug", isUnread(n) && "font-medium")}>{tr(n.text)}</span>
              <span className="text-xs text-muted-foreground">{tr(n.kind)} · {tr(ago(n.days))}</span>
            </span>
          </Link>
        ))}
      </div>
    )

  return (
    <div className="flex max-h-[min(70dvh,32rem)] flex-col">
      <div className="flex gap-1.5 overflow-x-auto px-4 pb-1 pt-1 [scrollbar-width:none]">
        {[{ id: "all", label: { ar: "الكل", en: "All" } }, ...kinds.map((k) => ({ id: k.en, label: k }))].map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={filter === k.id}
            onClick={() => setFilter(k.id)}
            className={cn(
              "h-8 shrink-0 rounded-full border px-3 text-xs transition-colors",
              filter === k.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted",
            )}
          >
            {tr(k.label)}
          </button>
        ))}
      </div>
      <div className="overflow-y-auto overscroll-contain pb-3">
        {shown.length === 0 ? (
          <Empty className="py-10">
            <EmptyHeader>
              <EmptyTitle>{tr({ ar: "لا جديد هنا", en: "Nothing new here" })}</EmptyTitle>
              <EmptyDescription>{tr({ ar: "ستظهر التنبيهات من هذا النوع هنا.", en: "Notifications of this kind will show here." })}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            {section(tr({ ar: "اليوم", en: "Today" }), today)}
            {section(tr({ ar: "سابقاً", en: "Earlier" }), earlier)}
          </>
        )}
      </div>
    </div>
  )
}

export function NotificationCentre({ role }: { role: Role }) {
  const tr = useT()
  const isMobile = useIsMobile()
  const account = useAccount()
  const [open, setOpen] = React.useState(false)
  const items = noticesFor(role)
  const unread = items.filter((n) => n.unread && !account?.read.includes(n.id)).length
  const label = tr({ ar: "التنبيهات", en: "Notifications" })

  const markAll = () => updateAccount((a) => ({ read: [...new Set([...a.read, ...items.map((n) => n.id)])] }))

  const trigger = (
    <Button variant="ghost" size="icon" className="relative size-10 rounded-full pointer-coarse:size-11" aria-label={unread ? `${label} (${unread})` : label}>
      <Bell className="size-5" />
      {unread > 0 && <span className="absolute end-2.5 top-2.5 size-2 rounded-full bg-foreground ring-2 ring-background" aria-hidden />}
    </Button>
  )

  const header = (
    <div className="flex items-center justify-between px-4 pt-3">
      <span className="font-semibold">{label}</span>
      {unread > 0 && (
        <button type="button" onClick={markAll} className="relative pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:size-[max(100%,44px)] pointer-coarse:before:-translate-1/2 pointer-coarse:before:content-[''] min-h-9 text-xs text-muted-foreground hover:text-foreground">
          {tr({ ar: "تعليم الكل كمقروء", en: "Mark all as read" })}
        </button>
      )}
    </div>
  )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger render={trigger} />
        <DrawerContent className="pb-safe">
          <DrawerHeader className="sr-only">
            <DrawerTitle>{label}</DrawerTitle>
          </DrawerHeader>
          {header}
          <List items={items} onPick={() => setOpen(false)} />
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={trigger} />
      <PopoverContent align="end" className="w-96 p-0">
        {header}
        <List items={items} onPick={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Command as CommandPrimitive } from "cmdk"
import { ArrowLeft, ArrowRight, Briefcase, Building2, ChevronLeft, ChevronRight, Clock, LayoutGrid, MessagesSquare, Search as SearchIcon, UserRound, UsersRound, type LucideIcon } from "lucide-react"
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Kbd } from "@/components/ui/kbd"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { buildIndex, type SearchEntry } from "@/lib/search-index"
import { hrefFromHere } from "@/lib/portal-nav"
import { goToSite } from "@/lib/handoff"

/* The search palette and its index (every page, job, person and company). Loaded the first
   time search opens, so no page pays for it on first load. */

const RECENT = "mockhub:recent-search"

function Trail({ trail }: { trail: SearchEntry["trail"] }) {
  const tr = useT()
  const lang = useLang()
  const Sep = lang === "ar" ? ChevronLeft : ChevronRight
  return (
    <span className="flex min-w-0 items-center gap-1 truncate text-xs text-muted-foreground">
      {trail.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Sep className="size-3 shrink-0 opacity-60" aria-hidden />}
          <span className="truncate">{tr(p)}</span>
        </React.Fragment>
      ))}
    </span>
  )
}

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const tr = useT()
  const router = useRouter()
  const account = useAccount()
  const [query, setQuery] = React.useState("")
  const [recent, setRecent] = React.useState<string[]>([])
  const index = React.useMemo(() => buildIndex(account?.role ?? null), [account?.role])

  React.useEffect(() => {
    if (open) {
      setQuery("")
      try {
        setRecent(JSON.parse(localStorage.getItem(RECENT) ?? "[]"))
      } catch {
        setRecent([])
      }
    }
  }, [open])

  const go = (entry: SearchEntry) => {
    const next = [entry.id, ...recent.filter((r) => r !== entry.id)].slice(0, 5)
    localStorage.setItem(RECENT, JSON.stringify(next))
    onOpenChange(false)
    // Search spans products (Jobs pages from the hub's investor space, and back): leave with a full load.
    const href = hrefFromHere(entry.href)
    if (/^https?:\/\//.test(href)) goToSite(href)
    else router.push(href)
  }

  const groups = React.useMemo(() => {
    const map = new Map<string, { label: SearchEntry["group"]; items: SearchEntry[] }>()
    for (const e of index) {
      const key = e.group.en
      if (!map.has(key)) map.set(key, { label: e.group, items: [] })
      map.get(key)!.items.push(e)
    }
    return [...map.values()]
  }, [index])

  const recentEntries = recent.map((id) => index.find((e) => e.id === id)).filter(Boolean) as SearchEntry[]
  const suggested = index.filter((e) => e.group.en === "Pages" || e.group.en === "MockHub Jobs pages").slice(0, 6)
  const empty = query.trim() === ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-0 h-dvh max-w-none translate-y-0 gap-0 overflow-hidden rounded-none border-0 p-0 sm:top-[12vh] sm:h-auto sm:max-w-2xl sm:rounded-3xl sm:border sm:shadow-xl sm:ring-0"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{tr({ ar: "البحث", en: "Search" })}</DialogTitle>
          <DialogDescription>{tr({ ar: "ابحث في كل الصفحات ومحتواها", en: "Search every page and its content" })}</DialogDescription>
        </DialogHeader>
        <Command
          className="h-full rounded-none! bg-popover p-0 sm:max-h-[72vh]"
          filter={(value, search, keywords) => {
            const hay = (value + " " + (keywords ?? []).join(" ")).toLowerCase()
            return search.toLowerCase().split(/\s+/).every((w) => hay.includes(w)) ? 1 : 0
          }}
        >
          {/* The search line: full width, large, with Cancel on phones */}
          <div className="flex items-center gap-3 border-b px-5 pt-safe">
            <SearchIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <CommandPrimitive.Input
              value={query}
              onValueChange={setQuery}
              placeholder={tr({ ar: "ابحث عن صفحة أو وظيفة أو شخص", en: "Search for a page, job or person" })}
              className="h-16 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              enterKeyHint="search"
            />
            <button type="button" onClick={() => onOpenChange(false)} className="min-h-11 shrink-0 px-1 text-sm text-muted-foreground sm:hidden">
              {tr({ ar: "إلغاء", en: "Cancel" })}
            </button>
            <Kbd className="hidden sm:inline-flex">Esc</Kbd>
          </div>
          <CommandList className="max-h-none flex-1 scroll-py-2 p-2 sm:max-h-[56vh]">
            <CommandEmpty className="py-14 text-center text-[0.95rem] text-muted-foreground">{tr({ ar: "لا نتائج. جرّب كلمة أقصر أو اسم مدينة.", en: "No results. Try a shorter word or a city name." })}</CommandEmpty>
            {empty ? (
              <>
                {recentEntries.length > 0 && (
                  <CommandGroup heading={tr({ ar: "عمليات بحث أخيرة", en: "Recent" })} className={GROUP}>
                    {recentEntries.map((e) => (
                      <Row key={"r" + e.id} entry={e} onSelect={() => go(e)} recent />
                    ))}
                  </CommandGroup>
                )}
                <CommandGroup heading={tr({ ar: "صفحات مقترحة", en: "Suggested pages" })} className={GROUP}>
                  {suggested.map((e) => (
                    <Row key={"s" + e.id} entry={e} onSelect={() => go(e)} />
                  ))}
                </CommandGroup>
              </>
            ) : (
              groups.map((g) => (
                <CommandGroup key={g.label.en} heading={tr(g.label)} className={GROUP}>
                  {g.items.map((e) => (
                    <Row key={e.group.en + e.id} entry={e} onSelect={() => go(e)} />
                  ))}
                </CommandGroup>
              ))
            )}
          </CommandList>
          <div className="hidden items-center gap-4 border-t bg-muted/40 px-5 py-3 text-xs text-muted-foreground sm:flex">
            <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> {tr({ ar: "فتح", en: "Open" })}</span>
            <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> {tr({ ar: "تنقّل", en: "Move" })}</span>
            <span className="ms-auto">{tr({ ar: "ابحث في كل منتجات موك هب", en: "Searches every MockHub product" })}</span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

const GROUP = "p-0 pb-2 **:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:pb-1.5 **:[[cmdk-group-heading]]:pt-3"

/** One icon per kind of result, in a quiet tile. */
const KIND: Record<string, LucideIcon> = {
  Pages: LayoutGrid,
  "MockHub Jobs pages": LayoutGrid,
  Jobs: Briefcase,
  Companies: Building2,
  Talent: UserRound,
  Teams: UsersRound,
  Messages: MessagesSquare,
}

function Row({ entry, onSelect, recent = false }: { entry: SearchEntry; onSelect: () => void; recent?: boolean }) {
  const tr = useT()
  const lang = useLang()
  const Icon = recent ? Clock : (KIND[entry.group.en] ?? SearchIcon)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <CommandItem
      value={`${entry.group.en}:${entry.id} ${entry.title.ar} ${entry.title.en}`}
      keywords={entry.keywords ? [entry.keywords] : undefined}
      onSelect={onSelect}
      className="min-h-14 gap-3.5 rounded-2xl! px-3 py-2.5 dark:data-selected:bg-foreground/10 [&>svg:last-child]:hidden"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-card text-muted-foreground group-data-selected/command-item:text-foreground">
        <Icon className="size-[1.1rem]" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[0.95rem] font-medium">{tr(entry.title)}</span>
        <Trail trail={entry.trail} />
      </span>
      <Go className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-data-selected/command-item:opacity-100" aria-hidden />
    </CommandItem>
  )
}

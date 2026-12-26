"use client"

import * as React from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { Compass, Moon, Sun } from "lucide-react"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { switchLang, useLang, useT } from "@/components/providers/lang"
import type { MoreGroup } from "@/components/shell/bottom-nav"
import type { Lang } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { ProductList, type ProductKey } from "@/components/shell/product-switcher"

const MODES = [
  { id: "light", icon: Sun, title: { ar: "فاتح", en: "Light" } },
  { id: "dark", icon: Moon, title: { ar: "داكن", en: "Dark" } },
] as const
const noop = () => () => {}

/** One segmented row: a set of radio buttons in a muted track. */
function Segmented({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full border p-1">
      {children}
    </div>
  )
}
const segment = (on: boolean) =>
  cn(
    "flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    on ? "bg-foreground text-background" : "text-muted-foreground",
  )

/**
 * Language and appearance, the phone's only place to change them outside sign-in,
 * and in a workspace the career assistant beside them.
 * Appearance is light or dark: until someone picks, it follows the phone, and the
 * switch shows whichever that is.
 */
function DisplayPrefs({ onAssistant }: { onAssistant?: () => void }) {
  const tr = useT()
  const lang = useLang()
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(noop, () => true, () => false)
  const current = mounted ? resolvedTheme : undefined
  const langs: { id: Lang; label: string }[] = [
    { id: "ar", label: "ع" },
    { id: "en", label: "EN" },
  ]
  return (
    <div className="flex items-center gap-2">
      {onAssistant && (
        <button
          type="button"
          onClick={onAssistant}
          aria-label={tr({ ar: "المساعد المهني", en: "Career assistant" })}
          className="flex min-h-[3.25rem] min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-foreground/25 px-3 text-sm font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Compass className="size-4 shrink-0" aria-hidden />
          {/* "Career assistant" doesn't fit beside the two switches in English; its full name is the sheet's title. */}
          <span className="truncate">{tr({ ar: "المساعد المهني", en: "Assistant" })}</span>
        </button>
      )}
      <div className="w-24 shrink-0">
        <Segmented label={tr({ ar: "اللغة", en: "Language" })}>
          {langs.map((l) => (
            <button key={l.id} type="button" role="radio" aria-checked={lang === l.id} lang={l.id} onClick={() => lang !== l.id && switchLang(l.id)} className={cn(segment(lang === l.id), "px-0")}>
              {l.label}
            </button>
          ))}
        </Segmented>
      </div>
      <div className={onAssistant ? "w-24 shrink-0" : "min-w-0 flex-1"}>
        <Segmented label={tr({ ar: "المظهر", en: "Appearance" })}>
          {MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={current === m.id} aria-label={tr(m.title)} title={tr(m.title)} onClick={() => setTheme(m.id)} className={cn(segment(current === m.id), "px-0")}>
              <m.icon className="size-4 shrink-0" aria-hidden />
              {/* Beside the assistant there is room for the icons only. */}
              {!onAssistant && <span className="truncate">{tr(m.title)}</span>}
            </button>
          ))}
        </Segmented>
      </div>
    </div>
  )
}

/** True while the list has more below its visible edge. */
function useMoreBelow(el: HTMLElement | null) {
  const [below, setBelow] = React.useState(false)
  React.useEffect(() => {
    if (!el) return
    const check = () => setBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 4)
    check()
    el.addEventListener("scroll", check, { passive: true })
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", check)
      ro.disconnect()
    }
  }, [el])
  return below
}

export function MoreDrawer({ open, onOpenChange: setOpen, more, extra, current, path, onAssistant }: { open: boolean; onOpenChange: (o: boolean) => void; more: MoreGroup[]; extra?: React.ReactNode; current?: ProductKey; path: string; onAssistant?: () => void }) {
  const tr = useT()
  // A state ref: the drawer's content mounts again each time it opens.
  const [list, setList] = React.useState<HTMLDivElement | null>(null)
  const below = useMoreBelow(list)
  const row = (on: boolean) =>
    cn("flex min-h-12 w-full items-center gap-2.5 rounded-xl border bg-card px-3 py-1.5 text-start text-sm transition-colors", on && "border-foreground/60 bg-secondary font-medium text-secondary-foreground")
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="pb-safe">
        {/* Grab handle (the whole sheet swipes down); a token that shows on both themes. */}
        <div className="flex shrink-0 justify-center pt-2.5" aria-hidden>
          <span className="h-1 w-10 rounded-full bg-muted-foreground/40" />
        </div>
        <DrawerHeader className="pt-2 group-data-[swipe-axis=y]/drawer-popup:text-start">
          <DrawerTitle className="px-2">{tr({ ar: "كل الصفحات", en: "All pages" })}</DrawerTitle>
        </DrawerHeader>
        <div ref={setList} className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-3 pb-4">
          {more.map((g, gi) => (
            <div key={gi} className="flex flex-col gap-1">
              {g.title && <div className="px-2 text-xs font-medium text-muted-foreground">{tr(g.title)}</div>}
              <ul className="grid grid-cols-2 gap-1.5">
                {g.items.map((i) => {
                  const on = !!i.href && (path === i.href || path.startsWith(i.href + "/"))
                  return (
                    <li key={i.id}>
                      {i.onSelect || !i.href ? (
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false)
                            i.onSelect?.()
                          }}
                          className={row(false)}
                        >
                          {i.icon && <i.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
                          <span className="line-clamp-2 leading-snug">{tr(i.title)}</span>
                        </button>
                      ) : (
                        <Link href={i.href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined} className={row(on)}>
                          {i.icon && <i.icon className={cn("size-4 shrink-0", on ? "text-current" : "text-muted-foreground")} aria-hidden />}
                          <span className="line-clamp-2 leading-snug">{tr(i.title)}</span>
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
          {extra}
          {!extra && current && (
            <div className="flex flex-col gap-1">
              <div className="px-2 text-xs font-medium text-muted-foreground">{tr({ ar: "منتجات موك هب", en: "MockHub products" })}</div>
              <ProductList current={current} />
            </div>
          )}
        </div>
        {/* Pinned under the list; its top edge shows when the list runs on below. */}
        <div className={cn("shrink-0 border-t px-4 pt-3 pb-4 transition-colors", below ? "border-border" : "border-transparent")}>
          <DisplayPrefs
            onAssistant={
              onAssistant &&
              (() => {
                setOpen(false)
                onAssistant()
              })
            }
          />
        </div>
      </DrawerContent>
    </Drawer>
  )
}

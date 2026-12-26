"use client"

import * as React from "react"
import { goToSite } from "@/lib/handoff"
import { ArrowLeft, ArrowRight } from "lucide-react"
import dynamic from "next/dynamic"
import type { Product } from "@/components/scenes/towers"

/* The towers (and their CSS) load as their own chunk, so they never block the first paint;
   the boxes below hold their exact size meanwhile. */
const TowersScene = dynamic(() => import("@/components/scenes/towers").then((m) => m.TowersScene), { ssr: false })
import { useLang, useT } from "@/components/providers/lang"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"
import type { Txt } from "@/lib/i18n"

type Item = { id: Product | "consulting"; name: Txt; line: Txt; href: string; visit: Txt }

/** The products the hub introduces together; each tower is one of them. */
export const PRODUCTS: Item[] = [
  { id: "jobs", name: { ar: "وظائف موك هب", en: "MockHub Jobs" }, line: { ar: "التوظيف والتدريب التعاوني وحاسبة القيمة السوقية بالريال.", en: "Hiring, co-op training and a market value calculator in riyals." }, href: siteUrl("jobs", "/"), visit: { ar: "زيارة وظائف موك هب", en: "Visit MockHub Jobs" } },
  { id: "seerah", name: { ar: "سيرة موك هب", en: "MockHub Seerah" }, line: { ar: "بطاقة مهنية تُقرأ بلمسة، وستاند يجمع الملفات في المعارض.", en: "A career card read with a tap, and a stand that collects profiles at fairs." }, href: siteUrl("seerah", "/"), visit: { ar: "زيارة سيرة موك هب", en: "Visit MockHub Seerah" } },
  { id: "rihlati", name: { ar: "رحلاتي", en: "Rihlati" }, line: { ar: "تجارب سياحية محلية في الأحساء والمنطقة الشرقية، وموك هب شريك بنسبة 50%.", en: "Local travel experiences in Al-Ahsa and the Eastern Province; MockHub is a 50% partner." }, href: "/rihlati", visit: { ar: "زيارة رحلاتي", en: "Visit Rihlati" } },
  { id: "incubator", name: { ar: "حاضنة موك هب الرقمية", en: "MockHub Digital Incubator" }, line: { ar: "تحتضن الأفكار والأبحاث والشركات الناشئة من الرياض.", en: "Incubates ideas, research and startups from Riyadh." }, href: siteUrl("incubator", "/"), visit: { ar: "زيارة الحاضنة", en: "Visit the incubator" } },
  { id: "consulting", name: { ar: "الاستشارات", en: "Consulting" }, line: { ar: "خطط توظيف ومعارض وبرامج تدريب تعاوني مع فريق موك هب على الأرض.", en: "Hiring plans, career fairs and co-op programmes with MockHub's team on the ground." }, href: "/#consulting", visit: { ar: "اطلب استشارة", en: "Request a consultation" } },
]

const TOWER_ORDER: Product[] = ["jobs", "seerah", "rihlati", "incubator"]

function FocusPanel({ focus, onChoose, chips = true }: { focus: Item["id"]; onChoose: (id: Item["id"]) => void; chips?: boolean }) {
  const tr = useT()
  const lang = useLang()
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const item = PRODUCTS.find((p) => p.id === focus) ?? PRODUCTS[0]
  return (
    <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
      {chips && (
        <div role="tablist" aria-label={tr({ ar: "منتجات موك هب", en: "MockHub products" })} className="flex flex-wrap gap-2">
          {PRODUCTS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={p.id === focus}
              aria-controls="hub-focus"
              onClick={() => onChoose(p.id)}
              className={cn("h-10 rounded-full border px-3.5 text-sm transition-colors", p.id === focus ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}
            >
              {tr(p.name)}
            </button>
          ))}
        </div>
      )}
      <div id="hub-focus" role="tabpanel" aria-live="polite" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          {!chips && <span className="font-semibold">{tr(item.name)}</span>}
          <p className="leading-relaxed text-ink-soft">{tr(item.line)}</p>
        </div>
        <a href={item.href} className="flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-foreground px-5 font-medium transition-colors hover:bg-foreground hover:text-background">
          {tr(item.visit)} <Go className="size-4" />
        </a>
      </div>
    </div>
  )
}

/**
 * Hub hero (board HubTowers): full width like the Jobs city. The sky runs edge to edge (the
 * section's colour), the towers stand at the end side and the heading at the start side, never
 * behind it. Hover, tap or a chip lifts a tower.
 * On phones the same full scene sits under the buttons, shrunk to the screen (never cropped):
 * tap a tower to open its product, tap a cloud to make it rain, swipe sideways to lift the next tower.
 */
export function HubHero({ children }: { children: React.ReactNode }) {
  const tr = useT()
  const lang = useLang()
  const [focus, setFocus] = React.useState<Item["id"]>("jobs")
  const start = React.useRef<{ x: number; y: number } | null>(null)
  const tower = focus === "consulting" ? null : focus
  const label = tr({ ar: "أبراج منتجات موك هب: الوظائف وسيرة ورحلاتي والحاضنة", en: "MockHub's product towers: Jobs, Seerah, Rihlati and the Incubator" })

  /** Pressing the lifted tower does what its Visit button does. */
  const open = (id: Item["id"]) => {
    const item = PRODUCTS.find((p) => p.id === id)
    if (item) goToSite(item.href)
  }

  const step = (dir: 1 | -1) => {
    const i = TOWER_ORDER.indexOf(tower ?? "jobs")
    setFocus(TOWER_ORDER[(i + dir + TOWER_ORDER.length) % TOWER_ORDER.length])
  }

  return (
    <>
      {/* The copy and the focus panel: the start side, never over the towers. */}
      <div className="relative z-10 flex flex-col gap-8 lg:w-[50%] lg:max-w-2xl">
        {children}
        <div className="hidden lg:block">
          <FocusPanel focus={focus} onChoose={setFocus} />
        </div>
      </div>
      {/* Desktop: the towers stand at the end side, full height of the hero; their sky is the section's, edge to edge. */}
      <div className="hidden lg:absolute lg:inset-y-0 lg:end-0 lg:block lg:w-[48%]">
        <TowersScene variant="hub" focus={tower} onFocus={setFocus} onOpen={open} label={label} className="size-full" />
      </div>
      {/* Phones and small tablets: the whole scene at the screen's width, then the focus panel. */}
      <div className="flex flex-col gap-3 lg:hidden">
        <div
          className="-mx-5 touch-pan-y select-none overflow-hidden md:-mx-10"
          onPointerDown={(e) => {
            start.current = { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={(e) => {
            const s = start.current
            start.current = null
            if (!s) return
            const dx = e.clientX - s.x
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
              // Swiping toward the reading direction's end moves to the next product.
              step((lang === "ar" ? dx > 0 : dx < 0) ? 1 : -1)
            }
          }}
        >
          <div className="h-[min(100vw,26rem)]"><TowersScene variant="hub" touch focus={tower} onFocus={setFocus} onOpen={open} label={label} className="size-full" /></div>
        </div>
        <div className="flex justify-center gap-1" role="group" aria-label={tr({ ar: "المنتج المعروض", en: "Product in focus" })}>
          {TOWER_ORDER.map((p) => {
            const item = PRODUCTS.find((x) => x.id === p)!
            return (
              <button key={p} type="button" onClick={() => setFocus(p)} aria-label={tr(item.name)} aria-current={tower === p ? "true" : undefined} className="flex size-11 items-center justify-center">
                <span className={cn("block size-2 rounded-full transition-colors", tower === p ? "bg-foreground" : "bg-stone/50")} />
              </button>
            )
          })}
        </div>
        <FocusPanel focus={focus} onChoose={setFocus} chips={false} />
      </div>
    </>
  )
}

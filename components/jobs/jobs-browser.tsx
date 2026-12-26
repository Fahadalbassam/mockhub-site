"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { toast } from "@/lib/toast"
import { BellRing, EyeOff, Search, SlidersHorizontal, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SelectField } from "@/components/ui/select-field"
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { JobRow, matchFor } from "@/components/jobs/job-row"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { useShared, writeShared } from "@/lib/store"
import { CITIES, JOBS, LEVELS, WORK_TYPES, companyById, type CityId, type Level, type WorkType } from "@/lib/data"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const PER_PAGE = 8

function Chips<T extends string>({ options, value, onChange }: { options: [T, { ar: string; en: string }][]; value: T[]; onChange: (v: T[]) => void }) {
  const tr = useT()
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(([id, label]) => {
        const on = value.includes(id)
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== id) : [...value, id])} className={cn("h-10 rounded-full border px-3.5 text-sm transition-colors", on ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>
            {tr(label)}
          </button>
        )
      })}
    </div>
  )
}

/** Search and filter jobs. Used on the public jobs page and inside the portal. */
export function JobsBrowser({ base, portal = false }: { base: string; portal?: boolean }) {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const gate = useSignInGate("jobs")
  const shared = useShared()
  const params = useSearchParams()
  const [q, setQ] = React.useState(params.get("q") ?? "")
  const [city, setCity] = React.useState<CityId | "">("")
  const [types, setTypes] = React.useState<WorkType[]>([])
  const [levels, setLevels] = React.useState<Level[]>([])
  const [page, setPage] = React.useState(1)
  const [sort, setSort] = React.useState<"fit" | "new" | "pay">(portal ? "fit" : "new")
  const [drawer, setDrawer] = React.useState(false)
  const field = account?.answers?.field as string | undefined

  const list = JOBS.filter((j) => {
    if (portal && shared.hidden.includes(j.id)) return false
    const c = companyById(j.company)
    const hay = `${j.title.ar} ${j.title.en} ${j.skills.join(" ")} ${c.name.ar} ${c.name.en}`.toLowerCase()
    if (q && !q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false
    if (city && j.city !== city) return false
    if (types.length && !types.includes(j.type)) return false
    if (levels.length && !levels.includes(j.level)) return false
    return true
  }).sort((a, b) => (sort === "fit" ? matchFor(b, field) - matchFor(a, field) : sort === "pay" ? b.salary[1] - a.salary[1] : a.days - b.days))
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const filters = types.length + levels.length + (city ? 1 : 0)
  const clear = () => { setTypes([]); setLevels([]); setCity(""); setQ(""); setPage(1) }

  const createAlert = () => {
    if (account === undefined) return
    if (account === null) {
      gate.require(() => { setDrawer(false); toast(tr({ ar: "سننبهك عند نشر وظائف بهذه المواصفات", en: "We'll let you know when jobs like these are posted" })) }, { title: { ar: "سجّل الدخول لإنشاء تنبيه", en: "Sign in to create an alert" } })
      return
    }
    setDrawer(false)
    toast(tr({ ar: "سننبهك عند نشر وظائف بهذه المواصفات", en: "We'll let you know when jobs like these are posted" }))
  }
  const alertButton = (
    <Button type="button" variant="outline" className="h-11 w-full rounded-full" onClick={createAlert}>
      <BellRing className="size-4" /> {tr({ ar: "أنشئ تنبيه وظائف", en: "Create a job alert" })}
    </Button>
  )

  const filterBody = (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">{tr({ ar: "نوع الدوام", en: "Work type" })}</span>
        <Chips options={Object.entries(WORK_TYPES) as [WorkType, { ar: string; en: string }][]} value={types} onChange={(v) => { setTypes(v); setPage(1) }} />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">{tr({ ar: "المستوى", en: "Level" })}</span>
        <Chips options={Object.entries(LEVELS) as [Level, { ar: string; en: string }][]} value={levels} onChange={(v) => { setLevels(v); setPage(1) }} />
      </div>
    </div>
  )

  return (
    <div className="flex flex-col gap-5">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-2 rounded-3xl border bg-card p-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} type="search" enterKeyHint="search" placeholder={tr({ ar: "المسمى أو المهارة أو الشركة", en: "Title, skill or company" })} className="h-12 rounded-2xl border-0 bg-transparent ps-10 shadow-none dark:bg-transparent" aria-label={tr({ ar: "بحث", en: "Search" })} />
        </div>
        <div className="flex gap-2">
          <SelectField value={city || "all"} onValueChange={(v) => { setCity(v === "all" ? "" : (v as CityId)); setPage(1) }} options={[{ value: "all", label: tr({ ar: "كل المدن", en: "All cities" }) }, ...(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))]} className="h-12 w-auto min-w-36 flex-1 rounded-2xl" aria-label={tr({ ar: "المدينة", en: "City" })} />
          <Button type="button" variant="outline" className="h-12 rounded-2xl px-4 lg:hidden" onClick={() => setDrawer(true)}>
            <SlidersHorizontal className="size-4" /> {tr({ ar: "تصفية", en: "Filters" })}{filters > 0 && <span className="tabular">({filters})</span>}
          </Button>
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden flex-col gap-5 self-start lg:sticky lg:top-24 lg:flex" aria-label={tr({ ar: "تصفية الوظائف", en: "Filter jobs" })}>
          {filterBody}
          {alertButton}
        </aside>

        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <span aria-live="polite" className="flex items-center gap-3">
              <span><span className="font-medium text-foreground tabular">{num(lang, list.length)}</span> {tr({ ar: list.length >= 3 && list.length <= 10 ? "وظائف متاحة" : "وظيفة متاحة", en: list.length === 1 ? "open job" : "open jobs" })}</span>
              {filters > 0 && <button type="button" onClick={clear} className="relative pointer-coarse:before:absolute pointer-coarse:before:top-1/2 pointer-coarse:before:left-1/2 pointer-coarse:before:size-[max(100%,44px)] pointer-coarse:before:-translate-1/2 pointer-coarse:before:content-[''] flex min-h-10 items-center gap-1 underline-offset-4 hover:text-foreground hover:underline"><X className="size-4" aria-hidden />{tr({ ar: "مسح التصفية", en: "Clear filters" })}</button>}
            </span>
            <label className="flex items-center gap-2">
              <span>{tr({ ar: "الترتيب", en: "Sort" })}</span>
              <SelectField
                value={sort}
                onValueChange={(v) => { setSort(v as typeof sort); setPage(1) }}
                options={[
                  ...(portal ? [{ value: "fit", label: tr({ ar: "الأنسب لك", en: "Best fit for you" }) }] : []),
                  { value: "new", label: tr({ ar: "الأحدث", en: "Newest" }) },
                  { value: "pay", label: tr({ ar: "الأعلى راتباً", en: "Highest pay" }) },
                ]}
                className="h-10 w-auto min-w-36 rounded-full"
                aria-label={tr({ ar: "ترتيب الوظائف", en: "Sort jobs" })}
              />
            </label>
          </div>
          {shown.length === 0 ? (
            <Empty className="rounded-3xl border border-dashed py-16">
              <EmptyHeader>
                <EmptyTitle>{tr({ ar: "لا وظائف بهذه المواصفات الآن", en: "No jobs like this right now" })}</EmptyTitle>
                <EmptyDescription>{tr({ ar: "جرّب مدينة أخرى أو خفّف التصفية، أو أنشئ تنبيهاً لنخبرك فور نشرها.", en: "Try another city or fewer filters, or create an alert and we'll tell you as soon as one is posted." })}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent><Button variant="outline" className="rounded-full" onClick={clear}>{tr({ ar: "مسح التصفية", en: "Clear filters" })}</Button></EmptyContent>
            </Empty>
          ) : (
            shown.map((j) => (
              <div key={j.id} className="group/row relative">
                <JobRow job={j} lang={lang} href={`${base}/${j.id}`} match={portal ? matchFor(j, field) : undefined} />
                {portal && (
                  <button
                    type="button"
                    onClick={() => { writeShared((s) => ({ ...s, hidden: [...s.hidden, j.id] })); toast(tr({ ar: "أُخفيت الوظيفة", en: "Job hidden" }), { action: { label: tr({ ar: "تراجع", en: "Undo" }), onClick: () => writeShared((s) => ({ ...s, hidden: s.hidden.filter((x) => x !== j.id) })) } }) }}
                    className="absolute top-3 end-[3.25rem] hidden size-9 items-center justify-center rounded-full bg-card text-muted-foreground hover:bg-muted md:top-4 md:end-[3.75rem] hover:text-foreground group-hover/row:flex group-focus-within/row:flex"
                    aria-label={tr({ ar: "إخفاء الوظيفة", en: "Hide job" })}
                  >
                    <EyeOff className="size-4" />
                  </button>
                )}
              </div>
            ))
          )}
          {pages > 1 && (
            <nav aria-label={tr({ ar: "الصفحات", en: "Pages" })} className="flex items-center justify-center gap-1.5 pt-3">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button key={p} type="button" aria-current={p === page ? "page" : undefined} onClick={() => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }) }} className={cn("size-11 rounded-full tabular", p === page ? "bg-foreground text-background" : "hover:bg-muted")}>
                  {p}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>

      <Drawer open={drawer} onOpenChange={setDrawer}>
        <DrawerContent className="pb-safe">
          <DrawerHeader><DrawerTitle>{tr({ ar: "تصفية الوظائف", en: "Filter jobs" })}</DrawerTitle></DrawerHeader>
          <div className="flex flex-col gap-5 overflow-y-auto overscroll-contain px-4">{filterBody}{alertButton}</div>
          <DrawerFooter className="flex-row">
            <Button variant="outline" className="h-12 flex-1 rounded-full" onClick={clear}>{tr({ ar: "مسح", en: "Clear" })}</Button>
            <Button className="h-12 flex-1 rounded-full" onClick={() => setDrawer(false)}>{lang === "ar" ? `اعرض ${num(lang, list.length)} وظيفة` : `Show ${list.length} jobs`}</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { BadgeCheck, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { SelectField } from "@/components/ui/select-field"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { CompanyMark } from "@/components/jobs/job-row"
import { FollowButton } from "@/components/jobs-public/keep-buttons"
import { useLang, useT } from "@/components/providers/lang"
import { CITIES, COMPANIES, JOBS, SECTORS, type CityId } from "@/lib/data"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export function CompaniesBrowser() {
  const tr = useT()
  const lang = useLang()
  const [q, setQ] = React.useState("")
  const [city, setCity] = React.useState<CityId | "">("")
  const [verified, setVerified] = React.useState(false)
  const [hiring, setHiring] = React.useState(false)
  const open = (id: string) => JOBS.filter((j) => j.company === id).length
  const list = COMPANIES.filter((c) => {
    const hay = `${c.name.ar} ${c.name.en} ${SECTORS[c.sector].ar} ${SECTORS[c.sector].en}`.toLowerCase()
    return (!q || hay.includes(q.toLowerCase())) && (!city || c.city === city) && (!verified || c.verified) && (!hiring || open(c.id) > 0)
  })
  const toggle = (on: boolean, set: (v: boolean) => void, label: { ar: string; en: string }) => (
    <button type="button" aria-pressed={on} onClick={() => set(!on)} className={cn("h-11 rounded-full border px-4 text-sm", on ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>{tr(label)}</button>
  )
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 rounded-3xl border bg-card p-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr({ ar: "اسم الشركة أو المجال", en: "Company name or field" })} className="h-12 rounded-2xl border-0 bg-transparent ps-10 shadow-none dark:bg-transparent" aria-label={tr({ ar: "بحث", en: "Search" })} />
        </div>
        <SelectField value={city || "all"} onValueChange={(v) => setCity(v === "all" ? "" : (v as CityId))} options={[{ value: "all", label: tr({ ar: "كل المدن", en: "All cities" }) }, ...(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))]} className="h-12 w-auto min-w-40 rounded-2xl" aria-label={tr({ ar: "المدينة", en: "City" })} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="me-auto text-sm text-muted-foreground" aria-live="polite"><span className="font-medium text-foreground tabular">{num(lang, list.length)}</span> {tr({ ar: list.length >= 3 && list.length <= 10 ? "شركات" : "شركة", en: list.length === 1 ? "company" : "companies" })}</span>
        {toggle(verified, setVerified, { ar: "موثقة فقط", en: "Verified only" })}
        {toggle(hiring, setHiring, { ar: "لديها وظائف شاغرة", en: "Hiring now" })}
      </div>
      {list.length === 0 ? (
        <Empty className="rounded-3xl border border-dashed py-14"><EmptyHeader><EmptyTitle>{tr({ ar: "لا شركات بهذه المواصفات", en: "No companies match" })}</EmptyTitle><EmptyDescription>{tr({ ar: "جرّب مدينة أخرى أو اسماً أقصر.", en: "Try another city or a shorter name." })}</EmptyDescription></EmptyHeader><button type="button" onClick={() => { setQ(""); setCity(""); setVerified(false); setHiring(false) }} className="h-11 rounded-full border bg-card px-5 text-sm hover:bg-muted">{tr({ ar: "مسح البحث والتصفية", en: "Clear search and filters" })}</button></Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((c) => {
            return (
              <li key={c.id} className="group relative flex items-start gap-4 rounded-3xl border bg-card p-5 transition-colors hover:border-stone focus-within:border-stone">
                <CompanyMark name={tr(c.name)} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Link href={`/companies/${c.id}`} className="flex items-center gap-1.5 font-semibold outline-none after:absolute after:inset-0 after:rounded-3xl group-hover:underline group-hover:underline-offset-4 focus-visible:underline">{tr(c.name)} {c.verified && <BadgeCheck className="size-4 shrink-0" aria-label={tr({ ar: "موثقة", en: "Verified" })} />}</Link>
                  <span className="text-sm text-muted-foreground">{tr(SECTORS[c.sector])} · {tr(CITIES[c.city])} · {tr(c.size)}</span>
                  <span className={cn("mt-1 text-sm", open(c.id) > 0 ? "font-medium" : "text-muted-foreground")}>{open(c.id) > 0 ? (lang === "ar" ? `${num(lang, open(c.id))} ${open(c.id) > 2 ? "وظائف شاغرة" : open(c.id) === 2 ? "وظيفتان شاغرتان" : "وظيفة شاغرة"}` : `${open(c.id)} open ${open(c.id) === 1 ? "job" : "jobs"}`) : tr({ ar: "لا وظائف شاغرة الآن", en: "No open jobs right now" })}</span>
                </div>
                <FollowButton id={c.id} className="relative z-10" />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

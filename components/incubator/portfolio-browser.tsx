"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { StateBadge } from "@/components/portal/state-badge"
import { SelectField } from "@/components/ui/select-field"
import { Button } from "@/components/ui/button"
import { usePortfolioCompanies } from "@/components/university/incubator-data"
import { useLang, useT } from "@/components/providers/lang"
import { universityById } from "@/lib/data"
import { VENTURES } from "@/lib/data/incubator"
import { COMPANY_PROFILE, COMPANY_SUBTYPES, COMPANY_TYPES, INCUBATOR_SECTORS, subtypeLabel, type CompanyType } from "@/lib/data/education"
import { num, sar, type Txt } from "@/lib/i18n"
import { countOf } from "@/lib/count"
import { cn } from "@/lib/utils"

type Card = { id: string; href?: string; name: string; meta?: string; line: string; stage: string; funding: string; jobs: number; type: CompanyType; subtype: string; sector: string; from?: string }

/** The incubator portfolio: MockHub's ventures and companies universities registered, with the same type tags and filters. */
export function PortfolioBrowser() {
  const tr = useT()
  const lang = useLang()
  const registered = usePortfolioCompanies()
  const [sector, setSector] = React.useState("all")
  const [type, setType] = React.useState<"all" | CompanyType>("all")
  const [subtype, setSubtype] = React.useState("all")

  const cards: Card[] = [
    ...VENTURES.map((v) => {
      const p = COMPANY_PROFILE[v.id]
      return { id: v.id, href: `/portfolio/${v.id}`, name: tr(v.name), meta: `${tr(v.field)} · ${lang === "ar" ? `دفعة ${v.cohort}` : `${v.cohort} cohort`}`, line: tr(v.line), stage: tr(v.stage), funding: tr(v.funding), jobs: v.jobs, type: p?.type ?? "application", subtype: p?.subtype ?? "digital", sector: p?.sector ?? "agtech" }
    }),
    ...registered.map((c) => ({ id: c.id, name: lang === "ar" ? c.nameAr || c.nameEn : c.nameEn || c.nameAr, line: c.products, stage: c.stage, funding: c.funding ? sar(lang, c.funding) : "—", jobs: c.jobs, type: c.type, subtype: c.subtype, sector: c.sector, from: c.university })),
  ]
  const shown = cards.filter((c) => (sector === "all" || c.sector === sector) && (type === "all" || c.type === type) && (subtype === "all" || c.subtype === subtype))
  const filtered = sector !== "all" || type !== "all" || subtype !== "all"
  const clear = () => { setSector("all"); setType("all"); setSubtype("all") }
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const sectors = INCUBATOR_SECTORS.filter((s) => cards.some((c) => c.sector === s.id))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={tr({ ar: "القطاع", en: "Sector" })}>
          {[{ id: "all", label: { ar: "كل القطاعات", en: "All sectors" } as Txt }, ...sectors].map((s) => (
            <button key={s.id} type="button" aria-pressed={sector === s.id} onClick={() => setSector(s.id)} className={cn("h-10 shrink-0 rounded-full border px-4 text-sm", sector === s.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr(s.label)}</button>
          ))}
        </div>
        <div className="grid gap-2 sm:flex sm:flex-wrap">
          <SelectField className="sm:w-56" value={type} onValueChange={(v) => { setType(v as "all" | CompanyType); setSubtype("all") }} aria-label={tr({ ar: "النوع", en: "Type" })} options={[{ value: "all", label: tr({ ar: "كل الأنواع", en: "All types" }) }, { value: "knowledge", label: tr(COMPANY_TYPES.knowledge) }, { value: "application", label: tr(COMPANY_TYPES.application) }]} />
          <SelectField className="sm:w-72" value={subtype} onValueChange={setSubtype} aria-label={tr({ ar: "النوع الفرعي", en: "Subtype" })} options={[{ value: "all", label: tr({ ar: "كل الأنواع الفرعية", en: "All subtypes" }) }, ...COMPANY_SUBTYPES.filter((s) => type === "all" || s.type === type).map((s) => ({ value: s.id, label: tr(s.label) }))]} />
          {filtered && <Button variant="ghost" className="h-11 rounded-full px-4" onClick={clear}>{tr({ ar: "مسح التصفية", en: "Clear filters" })}</Button>}
          <span className="text-sm text-muted-foreground sm:ms-auto sm:self-center" aria-live="polite">{countOf(lang, shown.length, ["شركة", "شركتان", "شركات", "شركة"], ["company", "companies"])}</span>
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed p-10 text-center">
          <p className="font-medium">{tr({ ar: "لا شركات تطابق هذه التصفية", en: "No companies match these filters" })}</p>
          <p className="text-sm text-muted-foreground">{tr({ ar: "جرّب قطاعاً آخر أو نوعاً أوسع.", en: "Try another sector or a broader type." })}</p>
          <Button variant="outline" className="h-11 rounded-full px-5" onClick={clear}>{tr({ ar: "عرض كل الشركات", en: "Show every company" })}</Button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((v) => {
            const sub = subtypeLabel(v.subtype)
            const uni = v.from ? universityById(v.from) : undefined
            const inner = (
              <>
                <span className="flex items-start justify-between gap-3">
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-xl font-semibold">{v.name}</span>
                    {(v.meta || uni) && <span className="text-sm text-muted-foreground">{v.meta ?? tr(uni!.name)}</span>}
                  </span>
                  {v.href && <Go className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-foreground ltr:group-hover:translate-x-0.5" aria-hidden />}
                </span>
                <span className="leading-relaxed text-ink-soft">{v.line}</span>
                <span className="flex flex-wrap gap-1.5">
                  <StateBadge tone="outline">{tr(COMPANY_TYPES[v.type])}{sub ? ` · ${tr(sub)}` : ""}</StateBadge>
                </span>
                <dl className="mt-auto grid grid-cols-3 gap-3 border-t pt-4 text-sm">
                  <div><dt className="text-muted-foreground">{tr({ ar: "المرحلة", en: "Stage" })}</dt><dd className="font-medium">{v.stage || "—"}</dd></div>
                  <div><dt className="text-muted-foreground">{tr({ ar: "التمويل", en: "Funding" })}</dt><dd className="font-medium">{v.funding}</dd></div>
                  <div><dt className="text-muted-foreground">{tr({ ar: "الوظائف", en: "Jobs" })}</dt><dd className="font-medium tabular">{num(lang, v.jobs)}</dd></div>
                </dl>
              </>
            )
            const cls = "group flex h-full flex-col gap-3 rounded-3xl border bg-card p-6 transition-colors"
            return <li key={v.id}>{v.href ? <Link href={v.href} className={cn(cls, "hover:border-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>{inner}</Link> : <div className={cls}>{inner}</div>}</li>
          })}
        </ul>
      )}
    </div>
  )
}

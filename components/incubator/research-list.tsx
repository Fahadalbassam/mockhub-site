"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, BadgeCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { usePublishedResearch } from "@/components/research/research-data"
import { useLang, useT } from "@/components/providers/lang"
import { universityById } from "@/lib/data"
import { RESEARCH_TYPES, type ResearchType } from "@/lib/data/education"
import { countOf } from "@/lib/count"
import { cn } from "@/lib/utils"

/** Published research from partner universities; each opens its detail page with the four request types. */
export function ResearchList() {
  const tr = useT()
  const lang = useLang()
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const list = usePublishedResearch()
  const [type, setType] = React.useState<ResearchType | "all">("all")
  const types = (Object.keys(RESEARCH_TYPES) as ResearchType[]).filter((k) => list.some((r) => r.type === k))
  const shown = list.filter((r) => type === "all" || r.type === type)
  const chip = (on: boolean) => cn("h-10 shrink-0 rounded-full border px-4 text-sm transition-colors", on ? "border-foreground bg-foreground text-background" : "hover:bg-muted")

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {types.length > 1 && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={tr({ ar: "النوع", en: "Type" })}>
            <button type="button" aria-pressed={type === "all"} onClick={() => setType("all")} className={chip(type === "all")}>{tr({ ar: "الكل", en: "All" })}</button>
            {types.map((k) => <button key={k} type="button" aria-pressed={type === k} onClick={() => setType(k)} className={chip(type === k)}>{tr(RESEARCH_TYPES[k])}</button>)}
          </div>
        )}
        <span className="text-sm text-muted-foreground md:ms-auto" aria-live="polite">{countOf(lang, shown.length, ["بحث", "بحثان", "أبحاث", "بحثاً"], ["piece of research", "pieces of research"])}</span>
      </div>
      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed p-10 text-center">
          <p className="font-medium">{tr({ ar: "لا أبحاث منشورة من هذا النوع الآن", en: "No published research of this type right now" })}</p>
          <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setType("all")}>{tr({ ar: "عرض كل الأبحاث", en: "Show all research" })}</Button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map((r) => {
            const uni = universityById(r.university)
            return (
              <li key={r.id}>
                <Link href={`/research/${r.id}`} className="group flex h-full flex-col gap-3 rounded-3xl border bg-card p-6 transition-colors hover:border-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                    {tr(RESEARCH_TYPES[r.type])}{uni ? ` · ${tr(uni.name)}` : ""}
                    {r.approved && <BadgeCheck className="size-4 text-success" aria-label={tr({ ar: "معتمد رسمياً", en: "Officially approved" })} />}
                  </span>
                  <span className="text-lg font-semibold leading-snug">{tr(r.title)}</span>
                  <span className="line-clamp-3 text-sm leading-relaxed text-ink-soft">{tr(r.summary)}</span>
                  <dl className="mt-auto grid grid-cols-2 gap-3 border-t pt-4 text-sm">
                    <div className="flex flex-col gap-1.5">
                      <dt className="text-muted-foreground">{tr({ ar: "جاهزية التقنية", en: "Readiness" })}</dt>
                      <dd className="flex flex-col gap-1.5">
                        <bdi className="font-medium tabular">TRL {r.trl}<span className="text-muted-foreground"> / 9</span></bdi>
                        <span aria-hidden className="flex gap-0.5">{Array.from({ length: 9 }, (_, i) => <span key={i} className={cn("h-1 flex-1 rounded-full", i < r.trl ? "bg-foreground" : "bg-muted")} />)}</span>
                      </dd>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <dt className="text-muted-foreground">{tr({ ar: "البراءة", en: "Patent" })}</dt>
                      <dd className="font-medium tabular">{r.patent ? <bdi>{r.patent}</bdi> : tr({ ar: "غير مسجلة", en: "Not filed" })}</dd>
                    </div>
                  </dl>
                  <span className="flex items-center gap-1 text-sm font-medium">{tr({ ar: "التفاصيل وطلب الشراكة", en: "Details and requests" })} <Go className="size-4 transition-transform group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" aria-hidden /></span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

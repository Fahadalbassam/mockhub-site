"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StateBadge } from "@/components/portal/state-badge"
import { useResearchSubmissions } from "@/components/incubator/research-submit"
import { useLang, useT } from "@/components/providers/lang"
import { UNIVERSITIES } from "@/lib/data"
import { RESEARCH_FIELDS, RESEARCH_KINDS } from "@/lib/data/incubator"

/** The signed-in person's submitted research, above the research ready for partners. */
export function MyResearch() {
  const tr = useT()
  const lang = useLang()
  const { account, value } = useResearchSubmissions()
  const date = new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric" })
  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-paper-muted p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{tr({ ar: "لديك بحث؟", en: "Have research?" })}</h2>
          <p className="text-muted-foreground">{tr({ ar: "قدّمه للحاضنة، ونجد له راعياً أو مرخّصاً أو تجربة ميدانية.", en: "Submit it to the incubator and we'll find a sponsor, a licensee or a field trial." })}</p>
        </div>
        <Button render={<Link href="/research/submit" />} className="h-11 rounded-full px-5"><Plus className="size-4" />{tr({ ar: "قدّم بحثاً", en: "Submit research" })}</Button>
      </div>
      {account && value.length > 0 && (
        <ul className="flex flex-col gap-2">
          {value.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-semibold">{r.title}</span>
                <span className="text-sm text-muted-foreground">
                  {tr(RESEARCH_KINDS.find((k) => k.id === r.kind)?.label ?? "")} · {tr(RESEARCH_FIELDS.find((f) => f.id === r.field)?.label ?? "")} · {tr(UNIVERSITIES.find((u) => u.id === r.university)?.short ?? "")} · {date.format(new Date(r.at))}
                </span>
              </span>
              <StateBadge tone="sand">{tr({ ar: "قيد المراجعة", en: "Under review" })}</StateBadge>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

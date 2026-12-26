"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SelectField } from "@/components/ui/select-field"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CompanyMark } from "@/components/jobs/job-row"
import { useLang, useT } from "@/components/providers/lang"
import { ago, CITIES, companyById, DEPARTMENTS, JOBS, WORK_TYPES, type Job } from "@/lib/data"
import { sarRange } from "@/lib/i18n"
import { StateBadge } from "@/components/portal/state-badge"
import { DEPARTMENT_NEED } from "@/lib/data/education"
import { OPP_KIND, useNeedOpps } from "@/components/university/department-need"

/** Jobs and training open to the university's students, ready to share. */
export function UniversityOpportunities() {
  const tr = useT()
  const lang = useLang()
  const [tab, setTab] = React.useState<"coop" | "jobs" | "need">("coop")
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "need") setTab("need")
  }, [])
  const { states } = useNeedOpps()
  const fromNeed = Object.entries(DEPARTMENT_NEED).flatMap(([d, n]) => n.opportunities.map((o) => ({ ...o, dept: d })))
  const [share, setShare] = React.useState<Job | null>(null)
  const [dept, setDept] = React.useState("all")
  const list = JOBS.filter((j) => (tab === "coop" ? j.type === "coop" : j.type !== "coop" && (j.level === "entry" || j.level === "junior")))

  return (
    <div className="flex flex-col gap-5">
      <Tabs value={tab} onValueChange={(v) => setTab(v as "coop" | "jobs" | "need")}>
        <TabsList className="h-11">
          <TabsTrigger value="coop" className="h-9 px-4">{tr({ ar: "تدريب تعاوني", en: "Co-op" })}</TabsTrigger>
          <TabsTrigger value="jobs" className="h-9 px-4">{tr({ ar: "وظائف للخريجين", en: "Graduate jobs" })}</TabsTrigger>
          <TabsTrigger value="need" className="h-9 px-4">{tr({ ar: "من الاحتياج", en: "From need" })}</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === "need" ? (
        <ul className="flex flex-col gap-3">
          {fromNeed.map((o) => {
            const d = DEPARTMENTS.find((x) => x.id === o.dept)
            const st = states[o.id]
            return (
              <li key={o.id} className="flex flex-col gap-2 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(o.title)} <StateBadge tone="sand">{tr({ ar: "من الاحتياج", en: "From need" })}</StateBadge></span>
                  <span className="text-sm text-muted-foreground">{tr(o.with)} · {tr(OPP_KIND[o.kind])}{d ? ` · ${tr(d.name)}` : ""}</span>
                </div>
                {st ? <StateBadge tone="success">{st === "shared" ? tr({ ar: "شوركت مع الطلاب", en: "Shared with students" }) : tr({ ar: "اقتُرحت على الشركة", en: "Proposed to the company" })}</StateBadge> : <Link href={`/university/departments/${o.dept}`} className="text-sm font-medium underline-offset-4 hover:underline">{tr({ ar: "افتح احتياج القسم", en: "Open the department's need" })}</Link>}
              </li>
            )
          })}
        </ul>
      ) : (
      <ul className="flex flex-col gap-3">
        {list.map((j) => {
          const c = companyById(j.company)
          return (
            <li key={j.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
              <CompanyMark name={tr(c.name)} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link href={`/jobs/${j.id}`} className="font-semibold hover:underline hover:underline-offset-4">{tr(j.title)}</Link>
                <span className="text-sm text-muted-foreground">{tr(c.name)} · {tr(CITIES[j.city])} · {tr(WORK_TYPES[j.type])} · <span className="tabular">{sarRange(lang, j.salary[0], j.salary[1])}</span> · {tr(ago(j.days))}</span>
              </div>
              <Button variant="outline" className="h-10 w-fit rounded-full px-4" onClick={() => setShare(j)}><Share2 className="size-4" /> {tr({ ar: "مشاركة مع الطلاب", en: "Share with students" })}</Button>
            </li>
          )
        })}
      </ul>
      )}
      <Dialog open={!!share} onOpenChange={(o) => !o && setShare(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr({ ar: "مشاركة مع الطلاب", en: "Share with students" })}</DialogTitle>
            <DialogDescription>{share ? tr(share.title) : ""}</DialogDescription>
          </DialogHeader>
          <label className="flex flex-col gap-2 text-sm font-medium">
            {tr({ ar: "من يصله التنبيه؟", en: "Who gets the notification?" })}
            <SelectField value={dept} onValueChange={setDept} aria-label={tr({ ar: "القسم", en: "Department" })} options={[{ value: "all", label: tr({ ar: "كل الطلاب", en: "All students" }) }, ...DEPARTMENTS.map((d) => ({ value: d.id, label: tr(d.name) }))]} />
          </label>
          <p className="text-sm text-muted-foreground">{tr({ ar: "تظهر الفرصة أولاً في لوحات الطلاب، مع اسم الجامعة.", en: "The opportunity shows first on students' dashboards, with the university's name." })}</p>
          <DialogFooter>
            <Button className="h-11 rounded-full px-6" onClick={() => { setShare(null); toast(tr({ ar: "شُوركت الفرصة مع الطلاب", en: "Shared with students" })) }}>{tr({ ar: "مشاركة", en: "Share" })}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

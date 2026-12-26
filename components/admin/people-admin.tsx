"use client"

import * as React from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Panel } from "@/components/portal/panel"
import { StateBadge } from "@/components/portal/state-badge"
import { useT } from "@/components/providers/lang"
import { useViewLog } from "@/components/admin/record-sheet"
import { ViewAs } from "@/components/admin/view-as"
import type { Txt } from "@/lib/i18n"

export type AdminPerson = { id: string; name: Txt; headline: Txt; city: Txt; university?: Txt; major?: Txt; years: number; skills: string[]; open: boolean; username: string }

/** People, read-only. Opening a person is a private view and goes to the audit log. */
export function PeopleAdmin({ people }: { people: AdminPerson[] }) {
  const tr = useT()
  const logView = useViewLog()
  const [q, setQ] = React.useState("")
  const [open, setOpen] = React.useState<string | null>(null)
  const current = people.find((p) => p.id === open) ?? null
  const shown = people.filter((p) => !q || `${p.name.ar} ${p.name.en} ${p.headline.ar} ${p.headline.en} ${p.username}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr({ ar: "الاسم أو الوصف أو اسم المستخدم", en: "Name, headline or username" })} className="h-11 ps-9" aria-label={tr({ ar: "بحث", en: "Search" })} />
      </div>
      {shown.length === 0 ? (
        <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">{tr({ ar: "لا أحد بهذا الاسم.", en: "No one by that name." })}</p>
      ) : (
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {shown.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  setOpen(p.id)
                  logView(`person:${p.id}`)
                }}
                className="flex min-h-16 w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 text-start transition-colors hover:bg-muted/60"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium">{tr(p.name)}</span>
                  <span className="text-sm text-muted-foreground">{tr(p.headline)} · {tr(p.city)}{p.university && ` · ${tr(p.university)}`}</span>
                </span>
                {p.open && <StateBadge tone="sand">{tr({ ar: "متاح للعمل", en: "Open to work" })}</StateBadge>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <Panel open={!!current} onOpenChange={(o) => !o && setOpen(null)} title={current ? tr(current.name) : ""} description={current ? tr(current.headline) : undefined}>
        {current && (
          <div className="flex flex-col gap-4 text-sm">
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-muted p-4">
              <div><dt className="text-muted-foreground">{tr({ ar: "اسم المستخدم", en: "Username" })}</dt><dd className="font-medium" dir="ltr">@{current.username}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "المدينة", en: "City" })}</dt><dd className="font-medium">{tr(current.city)}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "الجامعة", en: "University" })}</dt><dd className="font-medium">{current.university ? tr(current.university) : "—"}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "التخصص", en: "Major" })}</dt><dd className="font-medium">{current.major ? tr(current.major) : "—"}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "سنوات الخبرة", en: "Years of experience" })}</dt><dd className="font-medium">{current.years}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "متاح للعمل", en: "Open to work" })}</dt><dd className="font-medium">{current.open ? tr({ ar: "نعم", en: "Yes" }) : tr({ ar: "لا", en: "No" })}</dd></div>
            </dl>
            <section className="flex flex-col gap-2">
              <h3 className="font-semibold">{tr({ ar: "المهارات", en: "Skills" })}</h3>
              <ul className="flex flex-wrap gap-1.5">{current.skills.map((s) => <li key={s} className="rounded-full border px-3 py-1" dir="ltr">{s}</li>)}</ul>
            </section>
            <ViewAs target={`person:${current.id}`} path={`/portfolio/${current.username}`} label={{ ar: "عرض الملف العام", en: "View public profile" }} />
            <p className="text-xs text-muted-foreground">{tr({ ar: "للاطلاع فقط. فتح هذا الملف يُسجّل في سجل التدقيق باسمك. لا تظهر هنا الرسائل أو القيمة السوقية أو الراتب.", en: "Read only. Opening this profile is written to the audit log under your name. Messages, market value and salary never show here." })}</p>
          </div>
        )}
      </Panel>
    </div>
  )
}

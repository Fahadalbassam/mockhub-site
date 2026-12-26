"use client"

import * as React from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { SelectField } from "@/components/ui/select-field"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { UserAvatar } from "@/components/shell/user-avatar"
import { Button } from "@/components/ui/button"
import { useLang, useT } from "@/components/providers/lang"
import { countOf } from "@/lib/count"
import { CITIES, personById, TEAMS, type CityId } from "@/lib/data"

export function TeamsBrowser() {
  const tr = useT()
  const lang = useLang()
  const [q, setQ] = React.useState("")
  const [tech, setTech] = React.useState("")
  const [city, setCity] = React.useState<CityId | "">("")
  const techs = [...new Set(TEAMS.flatMap((t) => t.skills))]
  const list = TEAMS.filter((t) => t.state !== "disbanded").filter((t) => {
    const hay = `${t.name.ar} ${t.name.en} ${t.field.ar} ${t.field.en} ${t.skills.join(" ")}`.toLowerCase()
    return (!q || hay.includes(q.toLowerCase())) && (!tech || t.skills.includes(tech)) && (!city || t.city === city)
  })
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 rounded-3xl border bg-card p-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr({ ar: "الفريق أو المهارة", en: "Team or skill" })} className="h-12 rounded-2xl border-0 bg-transparent ps-10 shadow-none" aria-label={tr({ ar: "بحث", en: "Search" })} />
        </div>
        <SelectField value={tech || "\all"} onValueChange={(v) => setTech(v === "\all" ? "" : v)} options={[{ value: "\all", label: tr({ ar: "كل التقنيات", en: "All technologies" }) }, ...techs.map((s) => ({ value: s, label: s }))]} className="h-12 w-auto min-w-36 rounded-2xl" aria-label={tr({ ar: "التقنية", en: "Technology" })} />
        <SelectField value={city || "all"} onValueChange={(v) => setCity(v === "all" ? "" : (v as CityId))} options={[{ value: "all", label: tr({ ar: "كل المدن", en: "All cities" }) }, ...(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))]} className="h-12 w-auto min-w-36 rounded-2xl" aria-label={tr({ ar: "المدينة", en: "City" })} />
      </div>
      <p className="-mt-1 text-sm text-muted-foreground" aria-live="polite">{countOf(lang, list.length, ["فريق", "فريقان", "فرق", "فريقاً"], ["team", "teams"])}</p>
      {list.length === 0 ? (
        <Empty className="rounded-3xl border border-dashed py-14">
          <EmptyHeader><EmptyTitle>{tr({ ar: "لا فرق بهذه المواصفات", en: "No teams match" })}</EmptyTitle><EmptyDescription>{tr({ ar: "جرّب تقنية أو مدينة أخرى، أو ابحث بكلمة أعم.", en: "Try another technology or city, or a broader word." })}</EmptyDescription></EmptyHeader>
          <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => { setQ(""); setTech(""); setCity("") }}>{tr({ ar: "عرض كل الفرق", en: "Show every team" })}</Button>
        </Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {list.map((t) => (
            <li key={t.id}>
              <Link href={`/teams/${t.id}`} className="flex h-full flex-col gap-3 rounded-3xl border bg-card p-6 transition-colors hover:border-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex items-start justify-between gap-3">
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-lg font-semibold">{tr(t.name)}</span>
                    <span className="text-sm text-muted-foreground">{tr(t.field)} · {tr(CITIES[t.city as CityId])}</span>
                  </span>
                  {t.state === "forming" && <span className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">{tr({ ar: "قيد التكوين", en: "Forming" })}</span>}
                </span>
                <p className="leading-relaxed text-ink-soft">{tr(t.about)}</p>
                <span className="text-sm text-muted-foreground tabular">{countOf(lang, t.members.length, ["عضو", "عضوان", "أعضاء", "عضواً"], ["member", "members"])} · {countOf(lang, t.projects, ["مشروع منجز", "مشروعان منجزان", "مشاريع منجزة", "مشروعاً منجزاً"], ["project delivered", "projects delivered"])}</span>
                <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
                  <span className="flex -space-x-2 rtl:space-x-reverse">{t.members.map((m) => <UserAvatar key={m} name={tr(personById(m).name)} className="size-8 ring-2 ring-card" />)}</span>
                  <span className="flex flex-wrap justify-end gap-1" dir="ltr">{t.skills.slice(0, 3).map((s) => <span key={s} className="rounded-full border px-2 py-0.5 text-xs">{s}</span>)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

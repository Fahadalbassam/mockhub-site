"use client"

import { SignInButton } from "@/components/auth/sign-in-button"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useStands } from "@/components/seerah/my-stands"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { PLACEMENT_KINDS, collectedFor, dayLabel, rangeLabel } from "@/lib/data/seerah"
import { num } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"

/** The profiles one stand collected, by day. */
export function CollectedList() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const params = useSearchParams()
  const { stands } = useStands(account)
  const [day, setDay] = React.useState<string>("all")
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const back = <Link href="/my-card" className="flex min-h-11 w-fit items-center gap-1.5 text-muted-foreground hover:text-foreground"><Back className="size-4" />{tr({ ar: "ستانداتي", en: "My stands" })}</Link>

  // Reserve the signed-out card's height until the browser knows who is signed in (no jump).
  if (account === undefined) return <div aria-hidden className="min-h-40 rounded-3xl border bg-card" />
  if (account === null || (account.role !== "company" && account.role !== "university"))
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7">
        <p className="text-lg">{tr({ ar: "الملفات المجمعة تظهر لأصحاب الستاندات من الشركات والجامعات.", en: "Collected profiles show to companies and universities that own stands." })}</p>
        {account === null ? <SignInButton product="seerah" /> : <Button render={<a href={siteUrl("seerah", "/my-card")} />} className="h-11 rounded-full px-6">{tr({ ar: "بطاقتي", en: "My card" })}</Button>}
      </div>
    )

  const stand = stands.find((s) => s.id === params.get("stand")) ?? stands[0]
  if (!stand) return back
  const all = collectedFor(stand.id)
  const days = [...new Set(all.map((c) => c.day))]
  const shown = (day === "all" ? all : all.filter((c) => c.day === day)).slice().sort((a, b) => (a.day === b.day ? b.time.localeCompare(a.time) : b.day.localeCompare(a.day)))
  const kind = PLACEMENT_KINDS.find((k) => k.id === stand.placement.kind)!

  return (
    <div className="flex flex-col gap-6">
      {back}
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">{tr(stand.name)}</h1>
        <span className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin className="size-4" />{tr(kind.label)} · {tr(stand.placement.place)}</span>
          <span className="flex items-center gap-1"><CalendarDays className="size-4" />{rangeLabel(lang, stand.placement)}</span>
        </span>
      </header>

      {all.length === 0 ? (
        <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">{tr({ ar: "لم يجمع هذا الستاند ملفات بعد. تظهر هنا من أول لمسة، مرتبة حسب اليوم.", en: "This stand hasn't collected any profiles yet. They show here from the first tap, by day." })}</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2" role="group" aria-label={tr({ ar: "اليوم", en: "Day" })}>
            <button type="button" aria-pressed={day === "all"} onClick={() => setDay("all")} className={cn("h-11 rounded-full border px-4 text-sm", day === "all" ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>
              {tr({ ar: "كل الأيام", en: "All days" })} · <span className="tabular">{num(lang, all.length)}</span>
            </button>
            {days.map((d) => (
              <button key={d} type="button" aria-pressed={day === d} onClick={() => setDay(d)} className={cn("h-11 rounded-full border px-4 text-sm", day === d ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>
                {dayLabel(lang, d)} · <span className="tabular">{num(lang, all.filter((c) => c.day === d).length)}</span>
              </button>
            ))}
          </div>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {shown.map((c) => (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3 md:px-5">
                <UserAvatar name={tr(c.name)} className="size-10" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{tr(c.name)}</span>
                  <span className="truncate text-sm text-muted-foreground">{tr(c.headline)}{c.university ? ` · ${tr(c.university)}` : ""}</span>
                </span>
                <span className="hidden shrink-0 text-sm text-muted-foreground tabular sm:block" dir="ltr">{dayLabel(lang, c.day)} · {c.time}</span>
                {c.username ? (
                  <Button render={<a href={siteUrl("jobs", `/portfolio/${c.username}`)} />} variant="outline" className="h-10 shrink-0 rounded-full px-4">{tr({ ar: "الملف", en: "Profile" })}</Button>
                ) : account.role === "company" ? (
                  <Button render={<a href={siteUrl("jobs", "/company/applicants?stage=new")} />} variant="outline" className="h-10 shrink-0 rounded-full px-4">{tr({ ar: "في المتقدمين", en: "In applicants" })}</Button>
                ) : (
                  <Button render={<a href={siteUrl("jobs", "/university/students")} />} variant="outline" className="h-10 shrink-0 rounded-full px-4">{tr({ ar: "في الطلاب", en: "In students" })}</Button>
                )}
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">{account.role === "company"
            ? tr({ ar: "وصلت هذه الملفات إلى متقدميك بعلامة «قابلناه في المعرض».", en: "These profiles reached your applicants marked \"met at the fair\"." })
            : tr({ ar: "تظهر هذه الملفات لطلابك المرتبطين، وتدخل في مؤشرات التوظيف.", en: "Linked students among them show in your students and count in employment figures." })}</p>
        </>
      )}
    </div>
  )
}

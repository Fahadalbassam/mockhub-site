"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { toast } from "@/lib/toast"
import { Bookmark, MapPin, MessagesSquare, Search, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SelectField } from "@/components/ui/select-field"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { UserAvatar } from "@/components/shell/user-avatar"
import { StateBadge } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import { CITIES, COMPANY_JOBS, PEOPLE, universityById, type CityId, type Person } from "@/lib/data"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** Talent marketplace. Companies see profiles, never market value or salary. */
export function TalentBrowser() {
  const tr = useT()
  const lang = useLang()
  const params = useSearchParams()
  const [q, setQ] = React.useState(params.get("skill") ?? "")
  const [city, setCity] = React.useState<CityId | "">("")
  const [openOnly, setOpenOnly] = React.useState(true)
  const [saved, setSaved] = React.useState<string[]>([])
  const [savedOnly, setSavedOnly] = React.useState(false)
  const [invite, setInvite] = React.useState<Person | null>(null)
  const [job, setJob] = React.useState("")
  const jobs = COMPANY_JOBS.filter((j) => j.status === "active")

  const list = PEOPLE.filter((p) => {
    const hay = `${p.name.ar} ${p.name.en} ${p.headline.ar} ${p.headline.en} ${p.skills.join(" ")}`.toLowerCase()
    if (q && !q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false
    if (city && p.city !== city) return false
    if (openOnly && !p.open) return false
    if (savedOnly && !saved.includes(p.id)) return false
    return true
  })

  return (
    <div className="flex flex-col gap-5">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-2 rounded-3xl border bg-card p-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="search" placeholder={tr({ ar: "مهارة أو مسمى أو اسم", en: "Skill, title or name" })} className="h-12 rounded-2xl border-0 bg-transparent ps-10 shadow-none" aria-label={tr({ ar: "بحث", en: "Search" })} />
        </div>
        <SelectField value={city || "all"} onValueChange={(v) => setCity(v === "all" ? "" : (v as CityId))} options={[{ value: "all", label: tr({ ar: "كل المدن", en: "All cities" }) }, ...(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))]} className="h-12 w-auto min-w-36 rounded-2xl" aria-label={tr({ ar: "المدينة", en: "City" })} />
      </form>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)} className={cn("h-10 rounded-full border px-4 text-sm", openOnly ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr({ ar: "متاحون للعمل", en: "Open to work" })}</button>
        <button type="button" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)} className={cn("h-10 rounded-full border px-4 text-sm", savedOnly ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr({ ar: "المحفوظون", en: "Saved" })}</button>
        <span className="ms-auto text-sm text-muted-foreground">{lang === "ar" ? `${num(lang, list.length)} شخصاً` : `${list.length} people`}</span>
      </div>

      {list.length === 0 ? (
        <Empty className="rounded-3xl border border-dashed py-14">
          <EmptyHeader>
            <EmptyTitle>{tr({ ar: "لا أحد بهذه المواصفات", en: "No one matches this" })}</EmptyTitle>
            <EmptyDescription>{tr({ ar: "جرّب مهارة أقرب أو مدينة أخرى، أو أطلق حملة استقطاب.", en: "Try a nearby skill or another city, or launch a recruitment campaign." })}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map((p) => {
            const uni = p.university ? universityById(p.university) : undefined
            const isSaved = saved.includes(p.id)
            return (
              <li key={p.id} className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
                <div className="flex items-start gap-3">
                  <UserAvatar name={tr(p.name)} className="size-12" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <Link href={`/portfolio/${p.username}`} className="font-semibold hover:underline hover:underline-offset-4">{tr(p.name)}</Link>
                    <span className="text-sm text-muted-foreground">{tr(p.headline)}</span>
                    <span className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="size-3.5" />{tr(CITIES[p.city])}</span>
                      {uni && <span>{tr(uni.short)}</span>}
                      <span>{p.years === 0 ? tr({ ar: "طالب", en: "Student" }) : lang === "ar" ? (p.years === 1 ? "سنة خبرة" : p.years === 2 ? "سنتا خبرة" : `${num(lang, p.years)} سنوات خبرة`) : `${p.years} ${p.years === 1 ? "year" : "years"}`}</span>
                    </span>
                  </div>
                  {p.open && !openOnly && <StateBadge tone="sand">{tr({ ar: "متاح", en: "Open" })}</StateBadge>}
                </div>
                <ul className="flex flex-wrap gap-1.5" dir="ltr">{p.skills.map((s) => <li key={s} className="rounded-full border px-2.5 py-0.5 text-xs">{s}</li>)}</ul>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" className="h-10 rounded-full px-4" onClick={() => { setInvite(p); setJob(jobs[0]?.id ?? "") }}><Send className="size-4" /> {tr({ ar: "دعوة للتقديم", en: "Invite to apply" })}</Button>
                  <Button render={<Link href="/company/messages" />} variant="ghost" className="h-10 rounded-full px-4"><MessagesSquare className="size-4" /> {tr({ ar: "مراسلة", en: "Message" })}</Button>
                  <Button variant="ghost" size="icon" aria-pressed={isSaved} aria-label={isSaved ? tr({ ar: "إلغاء الحفظ", en: "Unsave" }) : tr({ ar: "حفظ", en: "Save" })} className="size-10 rounded-full" onClick={() => { setSaved(isSaved ? saved.filter((x) => x !== p.id) : [...saved, p.id]); toast(isSaved ? tr({ ar: "أُزيل من المحفوظين", en: "Removed from saved" }) : tr({ ar: "حُفظ المرشح", en: "Candidate saved" })) }}>
                    <Bookmark className={cn("size-5", isSaved && "fill-current")} />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">{tr({ ar: "تظهر هنا الملفات المرئية للشركات الموثقة فقط. السيرة الكاملة وبيانات التواصل بعد قبول الدعوة.", en: "Only profiles visible to verified companies show here. The full CV and contact details come after an invitation is accepted." })}</p>

      <Dialog open={!!invite} onOpenChange={(o) => !o && setInvite(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tr({ ar: "دعوة للتقديم", en: "Invite to apply" })}</DialogTitle>
            <DialogDescription>{invite ? tr(invite.name) : ""}</DialogDescription>
          </DialogHeader>
          <label className="flex flex-col gap-2 text-sm font-medium">
            {tr({ ar: "على أي وظيفة؟", en: "For which job?" })}
            <SelectField value={job || undefined} onValueChange={setJob} options={jobs.map((j) => ({ value: j.id, label: tr(j.title) }))} />
          </label>
          <p className="text-sm text-muted-foreground">{tr({ ar: "تظهر الدعوة في لوحته الرئيسية، ويقرر هو القبول أو التجاهل.", en: "The invitation shows on their dashboard; they decide to accept or ignore it." })}</p>
          <DialogFooter>
            <Button className="h-11 rounded-full px-6" onClick={() => { toast(tr({ ar: "أُرسلت الدعوة", en: "Invitation sent" })); setInvite(null) }}>{tr({ ar: "أرسل الدعوة", en: "Send invitation" })}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { ChevronLeft, ChevronRight, Eye, Link2, Pencil, Plus, Trash2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { UserAvatar } from "@/components/shell/user-avatar"
import { Panel } from "@/components/me/panel"
import { CvFile, useCv } from "@/components/me/cv"
import { VerificationSummary } from "@/components/me/verification"
import { Progress } from "@/components/ui/progress"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { CITIES, WORK_TYPES, type CityId, type WorkType } from "@/lib/data"
import { PROFILE, type Entry } from "@/lib/data/personal"
import { sar, type Txt } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"

type Kind = "experience" | "education" | "projects" | "certificates"
export type Preferences = { types: WorkType[]; cities: CityId[]; salary: number; available: Available }
type Available = "now" | "2w" | "1m" | "3m"
type Stored = { bio?: string; skills?: string[]; lists?: Partial<Record<Kind, Entry[]>>; visibility?: "companies" | "public"; preferences?: Preferences }

const AVAILABLE: Record<Available, Txt> = {
  now: { ar: "فوراً", en: "Right away" },
  "2w": { ar: "خلال أسبوعين", en: "Within two weeks" },
  "1m": { ar: "خلال شهر", en: "Within a month" },
  "3m": { ar: "خلال ثلاثة أشهر", en: "Within three months" },
}
const PREF_TYPES: WorkType[] = ["full", "part", "contract", "remote", "hybrid"]
const PREF_CITIES: CityId[] = ["riyadh", "jeddah", "dammam", "khobar", "dhahran", "ahsa", "makkah", "madinah"]
const DEFAULT_PREFS: Preferences = { types: PROFILE.preferences.types as WorkType[], cities: PROFILE.preferences.cities as CityId[], salary: PROFILE.preferences.salary, available: "1m" }

const KIND_LABELS: Record<Kind, { title: Txt; add: Txt; titleField: Txt; orgField: Txt }> = {
  experience: { title: { ar: "الخبرة", en: "Experience" }, add: { ar: "إضافة خبرة", en: "Add experience" }, titleField: { ar: "المسمى", en: "Title" }, orgField: { ar: "الجهة", en: "Organisation" } },
  education: { title: { ar: "التعليم", en: "Education" }, add: { ar: "إضافة مؤهل", en: "Add education" }, titleField: { ar: "المؤهل", en: "Qualification" }, orgField: { ar: "الجامعة أو الكلية", en: "University or college" } },
  projects: { title: { ar: "المشاريع", en: "Projects" }, add: { ar: "إضافة مشروع", en: "Add project" }, titleField: { ar: "اسم المشروع", en: "Project name" }, orgField: { ar: "لمن أو مع من", en: "For or with" } },
  certificates: { title: { ar: "الشهادات", en: "Certificates" }, add: { ar: "إضافة شهادة", en: "Add certificate" }, titleField: { ar: "الشهادة", en: "Certificate" }, orgField: { ar: "الجهة المانحة", en: "Issued by" } },
}

/** The profile as stored for this account, with the seed filling the gaps. Used by the dashboard's profile health too. */
export function useProfile() {
  const account = useAccount()
  const stored = (account?.answers?.profile ?? {}) as Stored
  const save = (patch: Stored) => updateAccount((a) => ({ answers: { ...a.answers, profile: { ...((a.answers.profile as Stored) ?? {}), ...patch } } }))
  return { account, stored, save }
}

export function usernameOf(email: string) {
  return email.split("@")[0].toLowerCase().replace(/[^a-z0-9.]+/g, ".")
}

export function ProfileEditor() {
  const tr = useT()
  const lang = useLang()
  const { account, stored, save } = useProfile()
  const [bioOpen, setBioOpen] = React.useState(false)
  const [bio, setBio] = React.useState("")
  const [skill, setSkill] = React.useState("")
  const [edit, setEdit] = React.useState<{ kind: Kind; entry: Entry | null } | null>(null)
  const [form, setForm] = React.useState({ title: "", org: "", period: "", note: "" })
  const [prefsOpen, setPrefsOpen] = React.useState(false)
  const [prefs, setPrefs] = React.useState<Preferences>(DEFAULT_PREFS)
  const cv = useCv()
  if (!account) return null
  const current = stored.preferences ?? DEFAULT_PREFS
  const Go = lang === "ar" ? ChevronLeft : ChevronRight
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  const lists = (k: Kind) => stored.lists?.[k] ?? PROFILE[k]
  const skills = stored.skills ?? PROFILE.skills
  const bioText = stored.bio ?? tr(PROFILE.bio)
  const visibility = stored.visibility ?? "companies"
  const username = usernameOf(account.email)
  const publicUrl = siteUrl("jobs", `/portfolio/${username}`)
  const asTxt = (s: string): Txt => ({ ar: s, en: s })

  const openEntry = (kind: Kind, entry: Entry | null) => {
    setForm(entry ? { title: tr(entry.title), org: tr(entry.org), period: tr(entry.period), note: entry.note ? tr(entry.note) : "" } : { title: "", org: "", period: "", note: "" })
    setEdit({ kind, entry })
  }
  const saveEntry = () => {
    if (!edit || !form.title.trim()) return
    const list = lists(edit.kind)
    const next: Entry = { id: edit.entry?.id ?? `n${list.length + 1}${form.title.length}`, title: asTxt(form.title), org: asTxt(form.org), period: asTxt(form.period), note: form.note ? asTxt(form.note) : undefined }
    const updated = edit.entry ? list.map((e) => (e.id === edit.entry!.id ? next : e)) : [next, ...list]
    save({ lists: { ...stored.lists, [edit.kind]: updated } })
    updateAccount((a) => ({ checklist: [...new Set([...a.checklist, "profile"])] }))
    toast(tr({ ar: "حُفظ التعديل", en: "Saved" }))
    setEdit(null)
  }
  const removeEntry = () => {
    if (!edit?.entry) return
    save({ lists: { ...stored.lists, [edit.kind]: lists(edit.kind).filter((e) => e.id !== edit.entry!.id) } })
    toast(tr({ ar: "حُذف من ملفك", en: "Removed from your profile" }))
    setEdit(null)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="flex min-w-0 flex-col gap-8">
        <section className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6">
          <div className="flex items-center gap-4">
            <UserAvatar name={account.name} className="size-16 [&_[data-slot=avatar-fallback]]:text-lg" />
            <div className="flex min-w-0 flex-col">
              <span className="text-xl font-semibold">{account.name}</span>
              <span className="text-muted-foreground">{tr(PROFILE.experience[0].title)} · {tr(CITIES.khobar)}</span>
            </div>
          </div>
          <div className="flex items-start justify-between gap-3">
            <p className="leading-relaxed text-ink-soft">{bioText}</p>
            <Button variant="ghost" size="icon" className="size-10 shrink-0 rounded-full" aria-label={tr({ ar: "تعديل النبذة", en: "Edit bio" })} onClick={() => { setBio(bioText); setBioOpen(true) }}><Pencil className="size-4" /></Button>
          </div>
        </section>

        <Section title={tr({ ar: "المهارات", en: "Skills" })}>
          <div className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
            <ul className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => save({ skills: skills.filter((x) => x !== s) })} className="flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm hover:bg-muted" aria-label={tr({ ar: `إزالة ${s}`, en: `Remove ${s}` })} dir="ltr">
                    {s} <X className="size-3.5 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (skill.trim() && !skills.includes(skill.trim())) save({ skills: [...skills, skill.trim()] }); setSkill("") }}>
              <Input value={skill} onChange={(e) => setSkill(e.target.value)} placeholder={tr({ ar: "أضف مهارة", en: "Add a skill" })} className="h-11 flex-1 rounded-xl" enterKeyHint="done" />
              <Button type="submit" variant="outline" className="h-11 rounded-full px-5">{tr({ ar: "إضافة", en: "Add" })}</Button>
            </form>
          </div>
        </Section>

        {(Object.keys(KIND_LABELS) as Kind[]).map((k) => (
          <Section key={k} title={tr(KIND_LABELS[k].title)} action={<Button variant="ghost" className="h-10 rounded-full px-3" onClick={() => openEntry(k, null)}><Plus className="size-4" /> {tr(KIND_LABELS[k].add)}</Button>}>
            {lists(k).length === 0 ? (
              <p className="rounded-3xl border border-dashed p-6 text-center text-sm text-muted-foreground">{tr({ ar: "لا شيء هنا بعد.", en: "Nothing here yet." })}</p>
            ) : (
              <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
                {lists(k).map((e) => (
                  <li key={e.id} className="flex items-start gap-3 px-5 py-4">
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-medium">{tr(e.title)}</span>
                      <span className="text-sm text-muted-foreground">{tr(e.org)} · {tr(e.period)}</span>
                      {e.note && <span className="text-sm text-ink-soft">{tr(e.note)}</span>}
                    </div>
                    <Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "تعديل", en: "Edit" })} onClick={() => openEntry(k, e)}><Pencil className="size-4" /></Button>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        ))}

        <Section
          title={tr({ ar: "السيرة الذاتية", en: "CV" })}
          action={<Link href="/me/cv" className="flex min-h-10 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">{tr({ ar: "التحليل الكامل", en: "Full analysis" })} <Go className="size-4" /></Link>}
        >
          <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-muted-foreground">{tr({ ar: "جاهزية السيرة لأنظمة الفرز", en: "Readiness for screening systems" })}</span>
                <span className="text-xl font-semibold tabular">{cv.checking ? "…" : `${cv.score}%`}</span>
              </div>
              <Progress value={cv.score} className="h-2" aria-label={tr({ ar: "جاهزية السيرة", en: "CV readiness" })} />
              <span className="text-sm text-muted-foreground">
                {cv.toFix.length === 0
                  ? tr({ ar: "سيرتك جاهزة وتقرأها أنظمة الفرز كاملة.", en: "Your CV is ready and screening systems read all of it." })
                  : tr({ ar: `بقي ${cv.toFix.length} تعديلات، أولها: ${cv.toFix[0].title.ar}`, en: `${cv.toFix.length} changes left, first: ${cv.toFix[0].title.en}` })}
              </span>
            </div>
            <CvFile cv={cv} />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="h-11 rounded-full px-5" onClick={cv.pick} disabled={!!cv.upload || cv.checking}><Upload className="size-4" /> {tr({ ar: "استبدال السيرة", en: "Replace CV" })}</Button>
              {cv.toFix.length > 0 && <Button render={<Link href="/me/cv" />} variant="ghost" className="h-11 rounded-full px-4">{tr({ ar: "حسّن الجاهزية", en: "Improve readiness" })}</Button>}
            </div>
          </div>
        </Section>

        <Section title={tr({ ar: "تفضيلات العمل", en: "Work preferences" })} action={<Button variant="ghost" className="h-10 rounded-full px-3" onClick={() => { setPrefs(current); setPrefsOpen(true) }}><Pencil className="size-4" /> {tr({ ar: "تعديل", en: "Edit" })}</Button>}>
          <dl className="grid gap-4 rounded-3xl border bg-card p-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1"><dt className="text-sm text-muted-foreground">{tr({ ar: "نوع الدوام", en: "Work type" })}</dt><dd>{current.types.length ? current.types.map((x) => tr(WORK_TYPES[x])).join(lang === "ar" ? "، " : ", ") : tr({ ar: "أي نوع", en: "Any" })}</dd></div>
            <div className="flex flex-col gap-1"><dt className="text-sm text-muted-foreground">{tr({ ar: "المدن", en: "Cities" })}</dt><dd>{current.cities.length ? current.cities.map((c) => tr(CITIES[c])).join(lang === "ar" ? "، " : ", ") : tr({ ar: "أي مدينة", en: "Any city" })}</dd></div>
            <div className="flex flex-col gap-1"><dt className="text-sm text-muted-foreground">{tr({ ar: "الراتب المتوقع", en: "Expected salary" })}</dt><dd className="tabular">{sar(lang, current.salary)} <span className="text-sm text-muted-foreground">{tr({ ar: "(لا تراه الشركات)", en: "(companies don't see this)" })}</span></dd></div>
            <div className="flex flex-col gap-1"><dt className="text-sm text-muted-foreground">{tr({ ar: "متاح للبدء", en: "Available" })}</dt><dd>{tr(AVAILABLE[current.available])}</dd></div>
          </dl>
        </Section>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
          <span className="font-semibold">{tr({ ar: "من يرى ملفك", en: "Who sees your profile" })}</span>
          <div role="radiogroup" className="flex flex-col gap-2">
            {([
              { id: "companies", title: { ar: "الشركات الموثقة فقط", en: "Verified companies only" }, line: { ar: "يراه أصحاب العمل المعتمدون على موك هب", en: "Approved employers on MockHub see it" } },
              { id: "public", title: { ar: "عام", en: "Public" }, line: { ar: "يراه أي شخص معه الرابط", en: "Anyone with the link sees it" } },
            ] as const).map((o) => (
              <button key={o.id} type="button" role="radio" aria-checked={visibility === o.id} onClick={() => { save({ visibility: o.id }); toast(tr({ ar: "تغيّرت خصوصية ملفك", en: "Profile visibility changed" })) }} className={cn("flex min-h-14 flex-col items-start justify-center rounded-2xl border px-4 py-2.5 text-start", visibility === o.id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
                <span className="font-medium">{tr(o.title)}</span>
                <span className="text-sm text-muted-foreground">{tr(o.line)}</span>
              </button>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{tr({ ar: "قيمتك السوقية وراتبك المتوقع لا يظهران لأحد.", en: "Your market value and expected salary are never shown." })}</p>
        </div>
        <VerificationSummary />
        <div className="flex flex-col gap-2 rounded-3xl border bg-card p-5">
          <Button render={<Link href={`/portfolio/${username}`} />} variant="outline" className="h-11 rounded-full"><Eye className="size-4" /> {tr({ ar: "معاينة الملف العام", en: "Preview public profile" })}</Button>
          <Button variant="ghost" className="h-11 rounded-full" onClick={() => { navigator.clipboard?.writeText(publicUrl).catch(() => {}); toast(tr({ ar: "نُسخ رابط ملفك", en: "Profile link copied" })) }}><Link2 className="size-4" /> {tr({ ar: "نسخ رابط الملف", en: "Copy profile link" })}</Button>
        </div>
      </aside>

      <Panel open={bioOpen} onOpenChange={setBioOpen} title={tr({ ar: "النبذة", en: "Bio" })} description={tr({ ar: "سطران أو ثلاثة عمّا تجيده وما تبحث عنه.", en: "Two or three lines on what you're good at and what you're after." })} footer={<Button className="h-12 rounded-full" onClick={() => { save({ bio }); setBioOpen(false); toast(tr({ ar: "حُفظت النبذة", en: "Bio saved" })) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}>
        <Textarea rows={6} value={bio} onChange={(e) => setBio(e.target.value)} aria-label={tr({ ar: "النبذة", en: "Bio" })} />
      </Panel>

      <Panel
        open={prefsOpen}
        onOpenChange={setPrefsOpen}
        title={tr({ ar: "تفضيلات العمل", en: "Work preferences" })}
        description={tr({ ar: "نرتب لك الوظائف حسبها. الراتب المتوقع لا يظهر لأحد.", en: "We sort jobs for you by these. Your expected salary is never shown." })}
        footer={<Button className="h-12 rounded-full" onClick={() => { save({ preferences: prefs }); setPrefsOpen(false); toast(tr({ ar: "حُفظت تفضيلاتك", en: "Preferences saved" })) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        <Field>
          <FieldLabel>{tr({ ar: "نوع الدوام", en: "Work type" })}</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {PREF_TYPES.map((w) => <button key={w} type="button" aria-pressed={prefs.types.includes(w)} onClick={() => setPrefs({ ...prefs, types: toggle(prefs.types, w) })} className={cn("h-11 rounded-full border px-4 text-sm", prefs.types.includes(w) ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr(WORK_TYPES[w])}</button>)}
          </div>
        </Field>
        <Field>
          <FieldLabel>{tr({ ar: "المدن", en: "Cities" })}</FieldLabel>
          <div className="flex flex-wrap gap-1.5">
            {PREF_CITIES.map((c) => <button key={c} type="button" aria-pressed={prefs.cities.includes(c)} onClick={() => setPrefs({ ...prefs, cities: toggle(prefs.cities, c) })} className={cn("h-11 rounded-full border px-4 text-sm", prefs.cities.includes(c) ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr(CITIES[c])}</button>)}
          </div>
        </Field>
        <Field>
          <FieldLabel htmlFor="pf-salary">{tr({ ar: "الراتب الشهري المتوقع (ر.س)", en: "Expected monthly salary (SAR)" })}</FieldLabel>
          <Input id="pf-salary" inputMode="numeric" value={prefs.salary ? String(prefs.salary) : ""} onChange={(e) => setPrefs({ ...prefs, salary: Number(e.target.value.replace(/\D/g, "").slice(0, 6)) || 0 })} className="h-11 w-40" dir="ltr" />
        </Field>
        <Field>
          <FieldLabel>{tr({ ar: "متاح للبدء", en: "Available to start" })}</FieldLabel>
          <div role="radiogroup" className="grid grid-cols-2 gap-2">
            {(Object.keys(AVAILABLE) as Available[]).map((k) => <button key={k} type="button" role="radio" aria-checked={prefs.available === k} onClick={() => setPrefs({ ...prefs, available: k })} className={cn("min-h-11 rounded-xl border px-3 text-sm", prefs.available === k ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>{tr(AVAILABLE[k])}</button>)}
          </div>
        </Field>
      </Panel>

      <Panel
        open={!!edit}
        onOpenChange={(o) => !o && setEdit(null)}
        title={edit ? tr(edit.entry ? KIND_LABELS[edit.kind].title : KIND_LABELS[edit.kind].add) : ""}
        footer={
          <div className="flex w-full flex-col gap-2">
            <Button className="h-12 rounded-full" onClick={saveEntry} disabled={!form.title.trim()}>{tr({ ar: "حفظ", en: "Save" })}</Button>
            {edit?.entry && <Button variant="ghost" className="h-11 rounded-full text-destructive hover:text-destructive" onClick={removeEntry}><Trash2 className="size-4" /> {tr({ ar: "حذف من الملف", en: "Remove from profile" })}</Button>}
          </div>
        }
      >
        {edit && (
          <>
            <Field><FieldLabel htmlFor="en-title">{tr(KIND_LABELS[edit.kind].titleField)}</FieldLabel><Input id="en-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="h-11" /></Field>
            <Field><FieldLabel htmlFor="en-org">{tr(KIND_LABELS[edit.kind].orgField)}</FieldLabel><Input id="en-org" value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} className="h-11" /></Field>
            <Field><FieldLabel htmlFor="en-period">{tr({ ar: "الفترة", en: "Period" })}</FieldLabel><Input id="en-period" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} placeholder="2024 – 2026" className="h-11" /></Field>
            <Field><FieldLabel htmlFor="en-note">{tr({ ar: "إنجاز بالأرقام (اختياري)", en: "An achievement in numbers (optional)" })}</FieldLabel><Textarea id="en-note" rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
          </>
        )}
      </Panel>
    </div>
  )
}

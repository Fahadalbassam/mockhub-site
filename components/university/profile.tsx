"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { BadgeCheck, ExternalLink, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Field, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { Panel } from "@/components/portal/panel"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { ACCREDITATION, CITIES, universityById } from "@/lib/data"
import { QS_LINE } from "@/lib/data/education"
import { StateBadge } from "@/components/portal/state-badge"
import { INSTITUTION } from "@/lib/data/org-extra"
import { num } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"

type Part = "basics" | "offices" | null

const ACC_STATE = {
  accredited: { label: { ar: "معتمد", en: "Accredited" }, tone: "success" as const },
  review: { label: { ar: "قيد المراجعة", en: "Under review" }, tone: "outline" as const },
  candidate: { label: { ar: "مرحلة الترشح", en: "Candidate" }, tone: "sand" as const },
}

/** The university's identity, edited part by part, previewed as the public page. */
export function InstitutionProfile() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const uni = universityById(account?.university ?? "iau") ?? universityById("iau")!
  const [about, setAbout] = React.useState(tr({ ar: "جامعة حكومية في المنطقة الشرقية، تضم 21 كلية وأكثر من 45 ألف طالب وطالبة، ولها شراكات تدريب مع كبرى شركات الطاقة والتقنية.", en: "A public university in the Eastern Province with 21 colleges and over 45,000 students, and co-op partnerships with leading energy and technology companies." }))
  const [part, setPart] = React.useState<Part>(null)
  const [draft, setDraft] = React.useState(about)
  const checks = [
    { done: true, t: { ar: "الشعار والاسم", en: "Logo and name" } },
    { done: true, t: { ar: "البيانات الأساسية", en: "Basic details" } },
    { done: true, t: { ar: "الاعتماد", en: "Accreditation" } },
    { done: true, t: { ar: "مكاتب القبول والخريجين", en: "Admissions and alumni offices" } },
    { done: false, t: { ar: "الأبحاث المنشورة", en: "Published research" } },
  ]
  const pct = Math.round((checks.filter((c) => c.done).length / checks.length) * 100)

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6">
          <div className="flex items-start gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-base font-semibold text-primary-foreground">{uni.short.en.slice(0, 4)}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex items-center gap-2 text-xl font-semibold">{tr(uni.name)} <BadgeCheck className="size-5" aria-label={tr({ ar: "موثقة", en: "Verified" })} /></span>
              <span className="text-muted-foreground">{tr(CITIES[uni.city])} · {lang === "ar" ? `تأسست ${uni.founded}` : `Founded ${uni.founded}`} · {lang === "ar" ? `${num(lang, uni.students)} طالباً` : `${uni.students.toLocaleString("en")} students`}</span>
              <span className="text-sm text-muted-foreground" dir="ltr">{uni.domain}</span>
            </div>
            <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => { setDraft(about); setPart("basics") }}><Pencil className="size-4" /> {tr({ ar: "تعديل", en: "Edit" })}</Button>
          </div>
          <p className="leading-relaxed text-ink-soft">{about}</p>
          <Button render={<a href={siteUrl("jobs", `/universities/${uni.id}`)} target="_blank" rel="noreferrer" />} variant="ghost" className="h-10 w-fit rounded-full px-3">
            <ExternalLink className="size-4" /> {tr({ ar: "معاينة الصفحة العامة", en: "Preview the public page" })}
          </Button>
        </section>
        <Section title={tr({ ar: "حالة الاعتماد الأكاديمي", en: "Accreditation status" })}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {ACCREDITATION.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3.5">
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-medium">{tr(a.scope)}</span>
                  <span className="text-sm text-muted-foreground">{tr(a.body)} · {tr(a.until)}</span>
                </span>
                <StateBadge tone={ACC_STATE[a.state].tone}>{tr(ACC_STATE[a.state].label)}</StateBadge>
              </li>
            ))}
          </ul>
          <p className="text-sm text-ink-soft">{tr(QS_LINE)}</p>
        </Section>
        <Section title={tr({ ar: "المكاتب", en: "Offices" })} action={<Button variant="ghost" className="h-10 rounded-full" onClick={() => setPart("offices")}>{tr({ ar: "تعديل", en: "Edit" })}</Button>}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {INSTITUTION.offices.map((o) => (
              <li key={o.contact} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5"><span className="font-medium">{tr(o.name)}</span><span className="text-sm text-muted-foreground" dir="ltr">{o.contact}</span></li>
            ))}
          </ul>
        </Section>
        <Section title={tr({ ar: "أبحاث بارزة", en: "Featured research" })}>
          <ul className="flex flex-col gap-2">
            {INSTITUTION.research.map((r) => <li key={r.en} className="rounded-2xl border bg-card px-4 py-3 text-sm">{tr(r)}</li>)}
          </ul>
        </Section>
      </div>
      <aside className="flex flex-col gap-3 rounded-3xl border bg-card p-5 lg:self-start">
        <span className="font-semibold">{tr({ ar: "اكتمال الملف", en: "Profile completion" })}</span>
        <span className="text-3xl font-semibold tabular">{pct}%</span>
        <Progress value={pct} className="h-1.5" aria-hidden />
        <ul className="flex flex-col gap-2 pt-2 text-sm">
          {checks.map((c, i) => <li key={i} className={c.done ? "text-muted-foreground line-through decoration-stone" : ""}>{tr(c.t)}</li>)}
        </ul>
      </aside>
      <Panel
        open={!!part}
        onOpenChange={(o) => !o && setPart(null)}
        title={part === "offices" ? tr({ ar: "المكاتب", en: "Offices" }) : tr({ ar: "البيانات الأساسية", en: "Basic details" })}
        footer={<Button className="h-12 rounded-full" onClick={() => { if (part === "basics") setAbout(draft); setPart(null); toast(tr({ ar: "حُفظ الملف", en: "Profile saved" })) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        {part === "basics" ? (
          <>
            <Field><FieldLabel htmlFor="u-name">{tr({ ar: "الاسم الرسمي", en: "Official name" })}</FieldLabel><Input id="u-name" defaultValue={tr(uni.name)} className="h-11" /></Field>
            <Field><FieldLabel htmlFor="u-about">{tr({ ar: "نبذة", en: "About" })}</FieldLabel><Textarea id="u-about" rows={5} value={draft} onChange={(e) => setDraft(e.target.value)} /></Field>
            <Button variant="outline" className="h-11 w-fit rounded-full" onClick={() => toast(tr({ ar: "اختر ملف SVG أو PNG بحجم 512 بكسل على الأقل", en: "Choose an SVG or PNG of at least 512 px" }))}>{tr({ ar: "تغيير الشعار", en: "Change logo" })}</Button>
          </>
        ) : (
          INSTITUTION.offices.map((o) => (
            <Field key={o.contact}><FieldLabel htmlFor={o.contact}>{tr(o.name)}</FieldLabel><Input id={o.contact} type="email" dir="ltr" inputMode="email" defaultValue={o.contact} className="h-11" /></Field>
          ))
        )}
      </Panel>
    </div>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { BadgeCheck, Clock, ExternalLink, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Field, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { Section } from "@/components/page-header"
import { Panel } from "@/components/portal/panel"
import { CompanyMark } from "@/components/jobs/job-row"
import { useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { CITIES, companyById, SECTORS, type CityId, type SectorId } from "@/lib/data"
import { siteUrl } from "@/lib/sites"

/** The company's public identity: edit it here, preview what job seekers see. */
export function CompanyProfile() {
  const tr = useT()
  const account = useAccount()
  const base = companyById("namaa")
  const [d, setD] = React.useState({ name: tr(base.name), city: base.city as CityId, sector: base.sector as SectorId, size: tr(base.size), about: tr(base.about), site: "namaa.sa" })
  const [draft, setDraft] = React.useState(d)
  const [editing, setEditing] = React.useState(false)
  const [verify, setVerify] = React.useState<"verified" | "requested" | "none">(account?.workspace?.status === "review" ? "requested" : "verified")
  const checks = [
    { done: true, t: { ar: "الاسم والقطاع والمدينة", en: "Name, sector and city" } },
    { done: true, t: { ar: "نبذة عن المنشأة", en: "About the company" } },
    { done: true, t: { ar: "الشعار", en: "Logo" } },
    { done: false, t: { ar: "صور بيئة العمل", en: "Workplace photos" } },
    { done: false, t: { ar: "المزايا والثقافة", en: "Benefits and culture" } },
  ]
  const pct = Math.round((checks.filter((c) => c.done).length / checks.length) * 100)

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-5 rounded-3xl border bg-card p-5 md:p-6">
          <div className="flex items-start gap-4">
            <CompanyMark name={d.name} className="size-16 text-lg" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex items-center gap-2 text-xl font-semibold">{d.name} {verify === "verified" && <BadgeCheck className="size-5" aria-label={tr({ ar: "موثقة", en: "Verified" })} />}</span>
              <span className="text-muted-foreground">{tr(SECTORS[d.sector])} · {tr(CITIES[d.city])} · {d.size}</span>
              <span className="text-sm text-muted-foreground"><span dir="ltr">{d.site}</span></span>
            </div>
            <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => { setDraft(d); setEditing(true) }}><Pencil className="size-4" /> {tr({ ar: "تعديل", en: "Edit" })}</Button>
          </div>
          <p className="leading-relaxed text-ink-soft">{d.about}</p>
          <Button render={<a href={siteUrl("jobs", "/companies/namaa")} target="_blank" rel="noreferrer" />} variant="ghost" className="h-10 w-fit rounded-full px-3">
            <ExternalLink className="size-4" /> {tr({ ar: "معاينة الصفحة العامة", en: "Preview the public page" })}
          </Button>
        </section>
        <Section title={tr({ ar: "التوثيق", en: "Verification" })}>
          <div className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
            {verify === "verified" ? (
              <p className="flex items-center gap-2"><BadgeCheck className="size-5 text-success" /> {tr({ ar: "منشأة موثقة لدى موك هب. تظهر العلامة بجانب اسمكم في كل الوظائف.", en: "Verified by MockHub. The mark shows next to your name on every job." })}</p>
            ) : verify === "requested" ? (
              <p className="flex items-center gap-2"><Clock className="size-5" /> {tr({ ar: "طلب التوثيق قيد المراجعة لدى فريق موك هب.", en: "Your verification request is with MockHub's team." })}</p>
            ) : (
              <>
                <p className="text-muted-foreground">{tr({ ar: "التوثيق يثبت السجل التجاري ويرفع ثقة المتقدمين.", en: "Verification confirms your commercial registration and builds applicants' trust." })}</p>
                <Button className="h-11 w-fit rounded-full px-5" onClick={() => { setVerify("requested"); toast(tr({ ar: "أُرسل طلب التوثيق", en: "Verification request sent" })) }}>{tr({ ar: "اطلب التوثيق", en: "Request verification" })}</Button>
              </>
            )}
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">{tr({ ar: "السجل التجاري", en: "Commercial registration" })}</dt><dd className="tabular" dir="ltr">1010458821</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "الرقم الضريبي", en: "VAT number" })}</dt><dd className="tabular" dir="ltr">310458821900003</dd></div>
            </dl>
          </div>
        </Section>
      </div>
      <aside className="flex flex-col gap-3 rounded-3xl border bg-card p-5 lg:self-start">
        <span className="font-semibold">{tr({ ar: "اكتمال الملف", en: "Profile completion" })}</span>
        <span className="text-3xl font-semibold tabular">{pct}%</span>
        <Progress value={pct} className="h-1.5" aria-hidden />
        <ul className="flex flex-col gap-2 pt-2 text-sm">
          {checks.map((c, i) => <li key={i} className={c.done ? "text-muted-foreground line-through decoration-stone" : ""}>{tr(c.t)}</li>)}
        </ul>
        <p className="pt-2 text-sm text-muted-foreground">{tr({ ar: "الملفات المكتملة تستقبل متقدمين أكثر بنحو الثلث.", en: "Complete profiles get about a third more applicants." })}</p>
        <Link href="/company/members" className="text-sm underline underline-offset-4">{tr({ ar: "فريق التوظيف", en: "Recruiting team" })}</Link>
      </aside>

      <Panel
        open={editing}
        onOpenChange={setEditing}
        title={tr({ ar: "تعديل ملف المنشأة", en: "Edit company profile" })}
        footer={<Button className="h-12 rounded-full" onClick={() => { setD(draft); setEditing(false); toast(tr({ ar: "حُفظ الملف", en: "Profile saved" })) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        <Field><FieldLabel htmlFor="c-name">{tr({ ar: "الاسم التجاري", en: "Trading name" })}</FieldLabel><Input id="c-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="h-11" /></Field>
        <Field>
          <FieldLabel htmlFor="c-sector">{tr({ ar: "القطاع", en: "Sector" })}</FieldLabel>
          <SelectField id="c-sector" value={draft.sector} onValueChange={(v) => setDraft({ ...draft, sector: v as SectorId })} options={(Object.keys(SECTORS) as SectorId[]).map((s) => ({ value: s, label: tr(SECTORS[s]) }))} />
        </Field>
        <Field>
          <FieldLabel htmlFor="c-city">{tr({ ar: "المقر", en: "Head office" })}</FieldLabel>
          <SelectField id="c-city" value={draft.city} onValueChange={(v) => setDraft({ ...draft, city: v as CityId })} options={(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))} />
        </Field>
        <Field><FieldLabel htmlFor="c-size">{tr({ ar: "الحجم", en: "Size" })}</FieldLabel><Input id="c-size" value={draft.size} onChange={(e) => setDraft({ ...draft, size: e.target.value })} className="h-11" /></Field>
        <Field><FieldLabel htmlFor="c-site">{tr({ ar: "الموقع الإلكتروني", en: "Website" })}</FieldLabel><Input id="c-site" dir="ltr" inputMode="url" value={draft.site} onChange={(e) => setDraft({ ...draft, site: e.target.value })} className="h-11" /></Field>
        <Field><FieldLabel htmlFor="c-about">{tr({ ar: "نبذة", en: "About" })}</FieldLabel><Textarea id="c-about" rows={5} value={draft.about} onChange={(e) => setDraft({ ...draft, about: e.target.value })} /></Field>
      </Panel>
    </div>
  )
}

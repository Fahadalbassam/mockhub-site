"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { BookOpen, MoreHorizontal, Pencil, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Field, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { BucketEmpty, LifecycleTabs, type Bucket } from "@/components/portal/lifecycle-tabs"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { Panel } from "@/components/portal/panel"
import { ImpactPath } from "@/components/education/impact-path"
import { useLang, useT } from "@/components/providers/lang"
import { DEPARTMENTS } from "@/lib/data"
import { COMPANY_SUBTYPES, COMPANY_TYPES, INCUBATION_VISION, INCUBATOR_SECTORS, SELECTION_LINE, STEP_STATES, subtypeLabel, type CompanyType, type StepState } from "@/lib/data/education"
import { num, sar, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useThesisCampaigns } from "./campus-store"
import { THESIS_STATE, thesisType } from "./theses"
import { usePlan, useUniCompanies, type CompanyEntry } from "./incubator-data"

const STATE = { draft: { ar: "مسودة", en: "Draft" }, registered: { ar: "مسجلة", en: "Registered" }, archived: { ar: "مؤرشفة", en: "Archived" } }
const bucketOf = (s: CompanyEntry["state"]): Bucket => (s === "draft" ? "drafts" : s === "registered" ? "active" : "archived")
const STEPS: Txt[] = [{ ar: "المنشأة", en: "Company" }, { ar: "المؤسس والنشاط", en: "Founder and activity" }, { ar: "الأثر والارتباط الأكاديمي", en: "Impact and academic link" }]
const EMPTY: CompanyEntry = { id: "", nameAr: "", nameEn: "", founder: "", major: "", cohort: "2026", sector: "agtech", type: "application", subtype: "digital", activity: "", products: "", jobs: 0, funding: 0, standards: "", curriculum: "", stage: "", state: "draft", university: "iau" }
const STEP_TONE: Record<StepState, "success" | "sand" | "outline"> = { done: "success", doing: "sand", next: "outline" }

/* ---------- Company card ---------- */

function CompanyCard({ c, onEdit, onArchive, onLinks }: { c: CompanyEntry; onEdit: () => void; onArchive: () => void; onLinks: () => void }) {
  const tr = useT()
  const lang = useLang()
  const sector = INCUBATOR_SECTORS.find((s) => s.id === c.sector)
  const sub = subtypeLabel(c.subtype)
  return (
    <li className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="flex flex-wrap items-center gap-2 text-lg font-semibold">{c.nameAr || c.nameEn} {c.state !== "registered" && <StateBadge tone={toneOf(c.state)}>{tr(STATE[c.state])}</StateBadge>}</span>
          {c.nameEn && <span className="text-sm text-muted-foreground" dir="ltr">{c.nameEn}</span>}
        </div>
        <div className="flex items-start gap-1">
          {c.funding > 0 && (
            <span className="flex flex-col items-end text-end">
              <span className="font-semibold tabular">{sar(lang, c.funding)}</span>
              <span className="text-xs text-muted-foreground">{tr({ ar: "تمويل", en: "funding" })}</span>
            </span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="-me-2 size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>{c.state === "draft" ? tr({ ar: "متابعة التسجيل", en: "Continue registering" }) : tr({ ar: "تحديث البيانات", en: "Update details" })}</DropdownMenuItem>
              <DropdownMenuItem onClick={onArchive}>{c.state === "archived" ? tr({ ar: "إعادة من الأرشيف", en: "Restore" }) : tr({ ar: "أرشفة", en: "Archive" })}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {c.stage && <StateBadge tone="neutral">{c.stage}</StateBadge>}
        <StateBadge tone="sand">{tr(COMPANY_TYPES[c.type])}{sub ? ` · ${tr(sub)}` : ""}</StateBadge>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex flex-col gap-0.5"><dt className="text-muted-foreground">{tr({ ar: "المؤسس", en: "Founder" })}</dt><dd className="font-medium">{c.founder || "—"}</dd>{(c.major || c.cohort) && <dd className="text-xs text-muted-foreground">{[c.major, c.cohort && tr({ ar: `دفعة ${c.cohort}`, en: `Cohort ${c.cohort}` })].filter(Boolean).join(" · ")}</dd>}</div>
        <div className="flex flex-col gap-0.5"><dt className="text-muted-foreground">{tr({ ar: "وظائف مستحدثة", en: "Jobs created" })}</dt><dd className="font-medium tabular">{num(lang, c.jobs)}</dd></div>
      </dl>
      <div className="flex flex-col gap-1 text-sm">
        <span><span className="text-muted-foreground">{tr({ ar: "النشاط: ", en: "Activity: " })}</span>{sector ? tr(sector.label) : c.activity}</span>
        {c.products && <span className="leading-relaxed text-ink-soft">{c.products}</span>}
      </div>
      {(c.standards || c.curriculum) && (
        <div className="flex flex-col gap-1 rounded-2xl bg-muted px-4 py-3 text-sm">
          {c.standards && <span><span className="text-muted-foreground">{tr({ ar: "الارتباط بمعايير الجامعة: ", en: "University standards: " })}</span>{c.standards}</span>}
          {c.curriculum && <span><span className="text-muted-foreground">{tr({ ar: "تحديث المناهج: ", en: "Curriculum update: " })}</span>{c.curriculum}</span>}
        </div>
      )}
      <Button variant="outline" className="h-11 w-fit rounded-full px-4" onClick={onLinks}><BookOpen className="size-4" /> {tr({ ar: "الارتباط الأكاديمي ودراسة الحالة", en: "Academic link and case study" })}</Button>
    </li>
  )
}

/* ---------- Companies tab ---------- */

function Companies() {
  const tr = useT()
  const lang = useLang()
  const { list, save } = useUniCompanies(tr)
  const [bucket, setBucket] = React.useState<Bucket>("active")
  const [q, setQ] = React.useState("")
  const [sector, setSector] = React.useState("all")
  const [type, setType] = React.useState<"all" | CompanyType>("all")
  const [subtype, setSubtype] = React.useState("all")
  const [open, setOpen] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const [f, setF] = React.useState<CompanyEntry>(EMPTY)
  const [links, setLinks] = React.useState<CompanyEntry | null>(null)

  const registered = list.filter((c) => c.state === "registered")
  const counts = { knowledge: registered.filter((c) => c.type === "knowledge").length, application: registered.filter((c) => c.type === "application").length }
  const needle = q.trim().toLowerCase()
  const shown = list.filter((c) =>
    bucketOf(c.state) === bucket &&
    (sector === "all" || c.sector === sector) &&
    (type === "all" || c.type === type) &&
    (subtype === "all" || c.subtype === subtype) &&
    (!needle || [c.nameAr, c.nameEn, c.founder, c.products, c.major].some((x) => x.toLowerCase().includes(needle))),
  )
  const filtered = sector !== "all" || type !== "all" || subtype !== "all" || !!needle

  const start = (c?: CompanyEntry) => {
    setF(c ?? { ...EMPTY, id: `u${Date.now().toString(36)}` })
    setStep(0)
    setOpen(true)
  }
  const commit = (state: CompanyEntry["state"]) => {
    save({ ...f, state, stage: f.stage || (state === "registered" ? tr({ ar: "في البرنامج", en: "In the programme" }) : "") })
    toast(state === "registered" ? tr({ ar: "سُجلت المنشأة وتظهر على موقع حاضنة موك هب", en: "Company registered; it now shows on the MockHub incubator site" }) : tr({ ar: "حُفظت المسودة", en: "Draft saved" }))
    setBucket(bucketOf(state))
    setOpen(false)
  }
  const set = (patch: Partial<CompanyEntry>) => setF((x) => ({ ...x, ...patch }))
  const subOptions = COMPANY_SUBTYPES.filter((s) => s.type === f.type)

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6">
        <h2 className="text-lg font-semibold">{tr({ ar: "مسار الأثر", en: "The impact path" })}</h2>
        <ImpactPath lang={lang} counts compact />
        <p className="text-sm text-muted-foreground">{tr(SELECTION_LINE)}</p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <LifecycleTabs value={bucket} onChange={setBucket} labels={{ active: { ar: "المسجلة", en: "Registered" } }} />
        <Button className="h-11 rounded-full px-5" onClick={() => start()}><Plus className="size-4" /> {tr({ ar: "تسجيل شركة", en: "Register a company" })}</Button>
      </div>

      <div className="flex flex-col gap-2 rounded-3xl border bg-card p-2 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} type="search" enterKeyHint="search" placeholder={tr({ ar: "ابحث باسم الشركة أو المؤسس أو المنتج", en: "Search by company, founder or product" })} aria-label={tr({ ar: "بحث في الشركات", en: "Search companies" })} className="h-12 rounded-2xl border-0 bg-transparent ps-10 shadow-none" />
        </div>
        <div className="grid gap-2 sm:grid-cols-3 lg:flex">
          <SelectField className="h-12 rounded-2xl lg:w-48" value={sector} onValueChange={setSector} aria-label={tr({ ar: "القطاع", en: "Sector" })} options={[{ value: "all", label: tr({ ar: "كل القطاعات", en: "All sectors" }) }, ...INCUBATOR_SECTORS.map((x) => ({ value: x.id, label: tr(x.label) }))]} />
          <SelectField className="h-12 rounded-2xl lg:w-52" value={type} onValueChange={(v) => { setType(v as "all" | CompanyType); setSubtype("all") }} aria-label={tr({ ar: "النوع", en: "Type" })} options={[{ value: "all", label: tr({ ar: "كل الأنواع", en: "All types" }) }, { value: "knowledge", label: `${tr(COMPANY_TYPES.knowledge)} (${num(lang, counts.knowledge)})` }, { value: "application", label: `${tr(COMPANY_TYPES.application)} (${num(lang, counts.application)})` }]} />
          <SelectField className="h-12 rounded-2xl lg:w-56" value={subtype} onValueChange={setSubtype} aria-label={tr({ ar: "النوع الفرعي", en: "Subtype" })} options={[{ value: "all", label: tr({ ar: "كل الأنواع الفرعية", en: "All subtypes" }) }, ...COMPANY_SUBTYPES.filter((x) => type === "all" || x.type === type).map((x) => ({ value: x.id, label: tr(x.label) }))]} />
        </div>
        {filtered && <Button variant="ghost" className="h-11 shrink-0 rounded-full px-4" onClick={() => { setQ(""); setSector("all"); setType("all"); setSubtype("all") }}>{tr({ ar: "مسح التصفية", en: "Clear filters" })}</Button>}
      </div>

      {shown.length === 0 ? (
        filtered ? <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tr({ ar: "لا شركات تطابق هذه التصفية في هذا التبويب.", en: "No companies match these filters in this tab." })}</p> : <BucketEmpty bucket={bucket} what={{ ar: "شركات", en: "companies" }} />
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {shown.map((c) => (
            <CompanyCard key={c.id} c={c} onEdit={() => start(c)} onLinks={() => setLinks(c)} onArchive={() => { save({ ...c, state: c.state === "archived" ? "registered" : "archived" }); toast(c.state === "archived" ? tr({ ar: "أُعيدت من الأرشيف", en: "Restored" }) : tr({ ar: "أُرشفت", en: "Archived" })) }} />
          ))}
        </ul>
      )}

      {/* The academic link and case study, in full */}
      <Panel open={!!links} onOpenChange={(o) => !o && setLinks(null)} title={links ? links.nameAr || links.nameEn : ""} description={tr({ ar: "الارتباط الأكاديمي ودراسة الحالة", en: "Academic link and case study" })}>
        {links && (
          <div className="flex flex-col gap-4 pb-4">
            <div className="flex flex-col gap-1 rounded-2xl bg-muted p-4">
              <span className="text-sm text-muted-foreground">{tr({ ar: "الارتباط بمعايير الجامعة والاعتماد الأكاديمي", en: "Link to university standards and academic accreditation" })}</span>
              <span className="leading-relaxed">{links.standards || tr({ ar: "لم يُحدد بعد.", en: "Not set yet." })}</span>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl bg-muted p-4">
              <span className="text-sm text-muted-foreground">{tr({ ar: "تحديث المقررات والمناهج", en: "Course and curriculum update" })}</span>
              <span className="leading-relaxed">{links.curriculum || tr({ ar: "لم يُحدد بعد.", en: "Not set yet." })}</span>
            </div>
            <p className="text-sm text-muted-foreground">{tr({ ar: "تُستخدم الشركة دراسةَ حالة في المقرر، وتُحتسب في ملف الاعتماد المؤسسي.", en: "The company is used as a case study in the course and counts in the institutional accreditation file." })}</p>
          </div>
        )}
      </Panel>

      {/* Registration form */}
      <Panel
        open={open}
        onOpenChange={setOpen}
        title={f.nameAr ? tr({ ar: "بيانات المنشأة", en: "Company details" }) : tr({ ar: "تسجيل شركة", en: "Register a company" })}
        description={lang === "ar" ? `الخطوة ${step + 1} من 3 · ${tr(STEPS[step])}` : `Step ${step + 1} of 3 · ${tr(STEPS[step])}`}
        footer={
          <div className="flex gap-2">
            <Button variant="ghost" className="h-12 rounded-full px-4" onClick={() => commit("draft")}>{tr({ ar: "حفظ كمسودة", en: "Save draft" })}</Button>
            {step > 0 && <Button variant="outline" className="h-12 flex-1 rounded-full" onClick={() => setStep(step - 1)}>{tr({ ar: "السابق", en: "Back" })}</Button>}
            {step < 2 ? (
              <Button className="h-12 flex-1 rounded-full" disabled={(step === 0 && !f.nameAr.trim()) || (step === 1 && (!f.founder.trim() || !f.products.trim()))} onClick={() => setStep(step + 1)}>{tr({ ar: "التالي", en: "Next" })}</Button>
            ) : (
              <Button className="h-12 flex-1 rounded-full" onClick={() => commit("registered")}>{tr({ ar: "تسجيل", en: "Register" })}</Button>
            )}
          </div>
        }
      >
        <Progress value={((step + 1) / 3) * 100} className="h-1.5" aria-hidden />
        {step === 0 && (
          <>
            <Field><FieldLabel htmlFor="c-ar">{tr({ ar: "اسم الشركة بالعربية *", en: "Company name in Arabic *" })}</FieldLabel><Input id="c-ar" dir="rtl" value={f.nameAr} onChange={(e) => set({ nameAr: e.target.value })} className="h-11" /></Field>
            <Field><FieldLabel htmlFor="c-en">{tr({ ar: "اسم الشركة بالإنجليزية", en: "Company name in English" })}</FieldLabel><Input id="c-en" dir="ltr" value={f.nameEn} onChange={(e) => set({ nameEn: e.target.value })} className="h-11 rtl:text-right" /></Field>
            <Field><FieldLabel htmlFor="c-founder">{tr({ ar: "المؤسس *", en: "Founder *" })}</FieldLabel><Input id="c-founder" value={f.founder} onChange={(e) => set({ founder: e.target.value })} className="h-11" /></Field>
            <Field>
              <FieldLabel htmlFor="c-major">{tr({ ar: "التخصص الأكاديمي", en: "Academic major" })}</FieldLabel>
              <SelectField id="c-major" value={f.major || undefined} onValueChange={(v) => set({ major: v })} placeholder={tr({ ar: "اختر القسم", en: "Choose the department" })} options={DEPARTMENTS.map((d) => ({ value: tr(d.name), label: tr(d.name) }))} />
            </Field>
            <Field><FieldLabel htmlFor="c-cohort">{tr({ ar: "دفعة الحاضنة", en: "Incubator cohort" })}</FieldLabel><Input id="c-cohort" inputMode="numeric" value={f.cohort} onChange={(e) => set({ cohort: e.target.value.replace(/\D/g, "").slice(0, 4) })} className="h-11" /></Field>
          </>
        )}
        {step === 1 && (
          <>
            <Field>
              <FieldLabel htmlFor="c-sector">{tr({ ar: "النشاط والقطاع *", en: "Business activity and sector *" })}</FieldLabel>
              <SelectField id="c-sector" value={f.sector} onValueChange={(v) => set({ sector: v, activity: tr(INCUBATOR_SECTORS.find((s) => s.id === v)!.label) })} options={INCUBATOR_SECTORS.map((s) => ({ value: s.id, label: tr(s.label) }))} />
            </Field>
            <Field>
              <FieldLabel id="c-type-l">{tr({ ar: "النوع", en: "Type" })}</FieldLabel>
              <div role="radiogroup" aria-labelledby="c-type-l" className="grid grid-cols-2 gap-2">
                {(["knowledge", "application"] as CompanyType[]).map((t) => (
                  <button key={t} type="button" role="radio" aria-checked={f.type === t} onClick={() => set({ type: t, subtype: COMPANY_SUBTYPES.find((s) => s.type === t)!.id })} className={cn("min-h-12 rounded-2xl border px-3 text-start", f.type === t ? "border-foreground bg-secondary-soft font-medium" : "hover:bg-muted")}>{tr(COMPANY_TYPES[t])}</button>
                ))}
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="c-sub">{tr({ ar: "النوع الفرعي", en: "Subtype" })}</FieldLabel>
              <SelectField id="c-sub" value={f.subtype} onValueChange={(v) => set({ subtype: v })} options={subOptions.map((s) => ({ value: s.id, label: tr(s.label) }))} />
            </Field>
            <Field><FieldLabel htmlFor="c-products">{tr({ ar: "المنتجات والخدمات *", en: "Products and services *" })}</FieldLabel><Textarea id="c-products" rows={3} value={f.products} onChange={(e) => set({ products: e.target.value })} /></Field>
          </>
        )}
        {step === 2 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field><FieldLabel htmlFor="c-jobs">{tr({ ar: "الوظائف المحلية المستحدثة", en: "Local jobs created" })}</FieldLabel><Input id="c-jobs" inputMode="numeric" value={String(f.jobs)} onChange={(e) => set({ jobs: Number(e.target.value.replace(/\D/g, "")) || 0 })} className="h-11" /></Field>
              <Field><FieldLabel htmlFor="c-funding">{tr({ ar: "إجمالي التمويل (ر.س)", en: "Total funding raised (SAR)" })}</FieldLabel><Input id="c-funding" inputMode="numeric" dir="ltr" value={f.funding ? String(f.funding) : ""} onChange={(e) => set({ funding: Number(e.target.value.replace(/\D/g, "")) || 0 })} className="h-11 rtl:text-right" /></Field>
            </div>
            <Field><FieldLabel htmlFor="c-std">{tr({ ar: "الارتباط بمعايير الجامعة والاعتماد الأكاديمي", en: "Link to university standards and academic accreditation" })}</FieldLabel><Input id="c-std" value={f.standards} onChange={(e) => set({ standards: e.target.value })} placeholder={tr({ ar: "مثال: معيار الاعتماد 7.4", en: "For example: accreditation standard 7.4" })} className="h-11" /></Field>
            <Field><FieldLabel htmlFor="c-cur">{tr({ ar: "تحديث المقررات والمناهج", en: "Course and curriculum update" })}</FieldLabel><Input id="c-cur" value={f.curriculum} onChange={(e) => set({ curriculum: e.target.value })} placeholder={tr({ ar: "مثال: دراسة حالة في مقرر ريادة الأعمال ENT-302", en: "For example: a case study in ENT-302" })} className="h-11" /></Field>
          </>
        )}
      </Panel>
    </div>
  )
}

/* ---------- «خطة الاحتضان» ---------- */

function Plan() {
  const tr = useT()
  const { frameworks, update } = usePlan()
  const [col, setCol] = React.useState<"planning" | "execution">("planning")
  const [edit, setEdit] = React.useState<{ id: string; state: StepState; value: string; title: Txt; indicator: Txt } | null>(null)
  const column = (fw: (typeof frameworks)[number]) => {
    const done = fw.steps.filter((s) => s.state === "done").length
    return (
      <section key={fw.id} className={cn("flex flex-col gap-3", fw.id !== col && "hidden md:flex")}>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-semibold">{tr(fw.title)}</h2>
          <span className="text-sm text-muted-foreground tabular">{tr({ ar: `${done} من ${fw.steps.length}`, en: `${done} of ${fw.steps.length}` })}</span>
        </div>
        <ol className="flex flex-col gap-2">
          {fw.steps.map((s, i) => (
            <li key={s.id} className="flex items-start gap-3 rounded-3xl border bg-card p-4">
              <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-sm tabular", s.state === "done" ? "bg-foreground text-background" : "bg-muted")}>{i + 1}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-medium leading-snug">{tr(s.title)}</span>
                <span className="text-sm text-muted-foreground">{tr(s.owner)}</span>
                <span className="text-sm"><span className="font-semibold tabular">{s.state === "next" && s.value === "0" ? "—" : s.value}</span> <span className="text-muted-foreground">{tr(s.indicator)}</span></span>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StateBadge tone={STEP_TONE[s.state]}>{tr(STEP_STATES[s.state])}</StateBadge>
                <Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "تعديل الخطوة", en: "Edit step" })} onClick={() => setEdit({ id: s.id, state: s.state, value: s.value, title: s.title, indicator: s.indicator })}><Pencil className="size-4" /></Button>
              </div>
            </li>
          ))}
        </ol>
      </section>
    )
  }
  return (
    <div className="flex flex-col gap-6">
      <p className="rounded-3xl bg-paper-muted p-5 text-lg leading-relaxed">{tr(INCUBATION_VISION)}</p>
      <div className="md:hidden">
        <Tabs value={col} onValueChange={(v) => setCol(v as "planning" | "execution")}>
          <TabsList className="h-11 w-full">
            <TabsTrigger value="planning" className="h-9 flex-1">{tr({ ar: "التخطيط", en: "Planning" })}</TabsTrigger>
            <TabsTrigger value="execution" className="h-9 flex-1">{tr({ ar: "التنفيذ", en: "Execution" })}</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="grid gap-6 md:grid-cols-2">{frameworks.map(column)}</div>
      <Panel
        open={!!edit}
        onOpenChange={(o) => !o && setEdit(null)}
        title={edit ? tr(edit.title) : ""}
        description={tr({ ar: "يعدّلها مدير مساحة الجامعة أو المحرر.", en: "Changed by the university's admin or editor." })}
        footer={<Button className="h-12 rounded-full" onClick={() => { if (edit) update(edit.id, { state: edit.state, value: edit.value }); setEdit(null); toast(tr({ ar: "حُدّثت خطة الاحتضان", en: "Incubation plan updated" })) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        {edit && (
          <div className="flex flex-col gap-4 pb-2">
            <Field>
              <FieldLabel id="st-l">{tr({ ar: "الحالة", en: "Status" })}</FieldLabel>
              <div role="radiogroup" aria-labelledby="st-l" className="grid grid-cols-3 gap-2">
                {(["done", "doing", "next"] as StepState[]).map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={edit.state === s} onClick={() => setEdit({ ...edit, state: s })} className={cn("min-h-11 rounded-xl border px-2 text-sm", edit.state === s ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr(STEP_STATES[s])}</button>
                ))}
              </div>
            </Field>
            <Field>
              <FieldLabel htmlFor="st-v">{tr(edit.indicator)}</FieldLabel>
              <Input id="st-v" inputMode="decimal" value={edit.value} onChange={(e) => setEdit({ ...edit, value: e.target.value.slice(0, 12) })} className="h-11" />
            </Field>
          </div>
        )}
      </Panel>
    </div>
  )
}

/* ---------- Faculty research ---------- */

function FacultyResearch() {
  const tr = useT()
  const research = useThesisCampaigns().filter((c) => c.by && (c.state === "review" || c.state === "approved"))
  const deptName = (id?: string) => DEPARTMENTS.find((d) => d.id === id)?.name
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{tr({ ar: "يظهر البحث لشركاء الحاضنة بعد اعتماده في حملات الأطروحات.", en: "Research reaches incubator partners once it is approved in thesis campaigns." })}</p>
        <Button render={<Link href="/university/campaigns" />} variant="ghost" className="h-10 shrink-0 rounded-full px-4">{tr({ ar: "حملات الأطروحات", en: "Thesis campaigns" })}</Button>
      </div>
      <ul className="grid gap-3 lg:grid-cols-2">
        {research.map((c) => (
          <li key={c.id}>
            <Link href={`/university/campaigns/${c.id}`} className="flex flex-col gap-1 rounded-3xl border bg-card p-5 transition-colors hover:border-stone">
              <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(c.title)} <StateBadge tone={THESIS_STATE[c.state].tone}>{tr(THESIS_STATE[c.state].label)}</StateBadge></span>
              <span className="text-sm text-muted-foreground">{tr(thesisType(c))} · {tr(c.by!)}{deptName(c.dept) ? ` · ${tr(deptName(c.dept)!)}` : ""}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The university's incubator: companies (types, academic links), the incubation plan, and faculty research. */
export function UniversityIncubator() {
  const tr = useT()
  const lang = useLang()
  const { list } = useUniCompanies(tr)
  const [tab, setTab] = React.useState<"companies" | "plan" | "research">("companies")
  React.useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab")
    if (t === "plan" || t === "research") setTab(t)
  }, [])
  const count = list.filter((c) => c.state === "registered").length
  return (
    <div className="flex flex-col gap-6">
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList className="h-11 w-full justify-start scroll-strip sm:w-fit">
          <TabsTrigger value="companies" className="h-9 px-4">{tr({ ar: "الشركات", en: "Companies" })} <span className="tabular text-muted-foreground">({num(lang, count)})</span></TabsTrigger>
          <TabsTrigger value="plan" className="h-9 px-4">{tr({ ar: "خطة الاحتضان", en: "Incubation plan" })}</TabsTrigger>
          <TabsTrigger value="research" className="h-9 px-4">{tr({ ar: "أبحاث هيئة التدريس", en: "Faculty research" })}</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === "companies" && <Companies />}
      {tab === "plan" && <Plan />}
      {tab === "research" && <FacultyResearch />}
    </div>
  )
}

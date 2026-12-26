"use client"

import * as React from "react"
import { useDesktopFocus } from "@/lib/use-desktop-focus"
import { useRouter } from "next/navigation"
import { toast } from "@/lib/toast"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height"
import { useLang, useT } from "@/components/providers/lang"
import { EMPTY_JOB_FORM, jobForm, newId, saveJob, savedJobStatus, type JobForm } from "@/lib/company-store"
import { track } from "@/lib/track"
import { CITIES, LEVELS, ROLE_SALARIES, WORK_TYPES, type CityId, type Level, type WorkType } from "@/lib/data"
import { sar, sarRange } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Draft = JobForm
const EMPTY: Draft = EMPTY_JOB_FORM
const noop = () => () => {}
const STEPS = [
  { ar: "الأساسيات", en: "Basics" }, { ar: "الراتب", en: "Salary" }, { ar: "الوصف", en: "Description" }, { ar: "المتطلبات", en: "Requirements" }, { ar: "المراجعة", en: "Review" },
]

function Pills<T extends string>({ options, value, onChange }: { options: [T, { ar: string; en: string }][]; value: T; onChange: (v: T) => void }) {
  const tr = useT()
  return (
    <div role="radiogroup" className="flex flex-wrap gap-1.5">
      {options.map(([id, l]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)} className={cn("h-11 rounded-full border px-4 text-sm transition-colors", value === id ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>{tr(l)}</button>
      ))}
    </div>
  )
}

/**
 * Post a job one step at a time. Leaving keeps a draft.
 * `?draft=<id>` continues a draft; `?edit=<id>` edits a posted job.
 */
export function PostJob() {
  const titleRef = useDesktopFocus<HTMLInputElement>()
  const tr = useT()
  const lang = useLang()
  const router = useRouter()
  const search = React.useSyncExternalStore(noop, () => window.location.search, () => "")
  const [step, setStep] = React.useState(0)
  const [d, setD] = React.useState<Draft>(EMPTY)
  const [skill, setSkill] = React.useState("")
  // The job this form writes to: the one being edited or continued, or a new id on first save.
  const [target, setTarget] = React.useState<{ id: string; editing: boolean } | null>(null)
  const loaded = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (loaded.current === search) return
    loaded.current = search
    const q = new URLSearchParams(search)
    const id = q.get("edit") ?? q.get("draft")
    const form = id ? jobForm(id, lang) : undefined
    setStep(0)
    if (id && form) {
      setD(form)
      setTarget({ id, editing: savedJobStatus(id) !== "draft" })
    } else {
      setD(EMPTY)
      setTarget(null)
    }
  }, [search, lang])
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }))
  const market = ROLE_SALARIES[0]
  const editing = !!target?.editing
  const idFor = () => {
    if (target) return target.id
    const id = newId("jx")
    setTarget({ id, editing: false })
    return id
  }
  const saveDraft = (quiet = false) => {
    if (!d.title.trim()) {
      if (!quiet) toast(tr({ ar: "اكتب المسمى الوظيفي أولاً لحفظ المسودة.", en: "Add a job title first to save the draft." }))
      return
    }
    const id = idFor()
    saveJob(id, d, editing ? (savedJobStatus(id) ?? "draft") : "draft")
    if (!quiet) toast(tr(editing ? { ar: "حُفظت التعديلات.", en: "Changes saved." } : { ar: "حُفظت المسودة. تجدها في تبويب المسودات.", en: "Draft saved. You'll find it under Drafts." }))
  }
  const canNext = step !== 0 || d.title.trim().length > 2

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-7">
      {editing && <p className="rounded-2xl bg-muted p-4 text-sm leading-relaxed">{tr({ ar: "تعدّل وظيفة منشورة. تبقى النسخة الحالية ظاهرة حتى يراجع فريق موك هب التعديلات.", en: "You're editing a posted job. The current version stays up until MockHub's team reviews the changes." })}</p>}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5 flex-1" aria-hidden />
          <span className="text-sm tabular text-muted-foreground">{lang === "ar" ? `${step + 1} من ${STEPS.length}` : `${step + 1} of ${STEPS.length}`}</span>
        </div>
        <ol className="hidden gap-4 text-sm text-muted-foreground sm:flex">
          {STEPS.map((s, i) => <li key={i} className={cn(i === step && "font-medium text-foreground")}>{tr(s)}</li>)}
        </ol>
      </div>
      <AutoHeight deps={[step]}>
        <div className="flex flex-col gap-6 p-0.5">
          {step === 0 && (
            <>
              <Field>
                <FieldLabel htmlFor="title" className="text-base">{tr({ ar: "المسمى الوظيفي", en: "Job title" })}</FieldLabel>
                <Input id="title" value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder={tr({ ar: "مثال: مطور واجهات أمامية", en: "For example: Front-end developer" })} className="h-12 rounded-xl text-base" ref={titleRef} />
              </Field>
              <Field><FieldLabel>{tr({ ar: "نوع الدوام", en: "Work type" })}</FieldLabel><Pills options={Object.entries(WORK_TYPES) as [WorkType, { ar: string; en: string }][]} value={d.type} onChange={(type) => set({ type })} /></Field>
              <Field><FieldLabel>{tr({ ar: "المستوى", en: "Level" })}</FieldLabel><Pills options={Object.entries(LEVELS) as [Level, { ar: string; en: string }][]} value={d.level} onChange={(level) => set({ level })} /></Field>
              <Field>
                <FieldLabel htmlFor="city">{tr({ ar: "المدينة", en: "City" })}</FieldLabel>
                <SelectField id="city" value={d.city} onValueChange={(v) => set({ city: v as CityId })} options={(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))} className="h-12" />
              </Field>
            </>
          )}
          {step === 1 && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">{tr({ ar: "النطاق الشهري المعلن", en: "Published monthly range" })}</span>
                <span className="text-3xl font-semibold tabular">{sarRange(lang, d.salary[0], d.salary[1])}</span>
              </div>
              <Slider min={4000} max={40000} step={500} value={d.salary} onValueChange={(v) => set({ salary: v as [number, number] })} aria-label={tr({ ar: "نطاق الراتب", en: "Salary range" })} />
              <p className="rounded-2xl bg-muted p-4 text-sm leading-relaxed">
                {tr({ ar: "متوسط السوق لهذا النوع من الأدوار ", en: "The market average for roles like this is " })}<span className="font-medium tabular">{sar(lang, market.y2026)}</span>
                {tr({ ar: ". الوظائف ذات الرواتب المعلنة تجذب ضعف المتقدمين تقريباً.", en: ". Jobs with published salaries draw about twice the applicants." })}
              </p>
            </div>
          )}
          {step === 2 && (
            <>
              <Field><FieldLabel htmlFor="summary">{tr({ ar: "عن الدور", en: "About the role" })}</FieldLabel><Textarea id="summary" rows={3} value={d.summary} onChange={(e) => set({ summary: e.target.value })} /></Field>
              <Field><FieldLabel htmlFor="duties">{tr({ ar: "المهام", en: "Duties" })}</FieldLabel><Textarea id="duties" rows={5} value={d.duties} onChange={(e) => set({ duties: e.target.value })} /><FieldDescription>{tr({ ar: "مهمة في كل سطر.", en: "One duty per line." })}</FieldDescription></Field>
            </>
          )}
          {step === 3 && (
            <>
              <Field><FieldLabel htmlFor="req">{tr({ ar: "المتطلبات", en: "Requirements" })}</FieldLabel><Textarea id="req" rows={4} value={d.requirements} onChange={(e) => set({ requirements: e.target.value })} /></Field>
              <Field>
                <FieldLabel htmlFor="skill">{tr({ ar: "المهارات", en: "Skills" })}</FieldLabel>
                <div className="flex flex-wrap gap-1.5">
                  {d.skills.map((s) => <button key={s} type="button" onClick={() => set({ skills: d.skills.filter((x) => x !== s) })} className="flex h-9 items-center gap-1 rounded-full border bg-card px-3 text-sm" dir="ltr">{s} <X className="size-3.5" /></button>)}
                </div>
                <Input id="skill" value={skill} onChange={(e) => setSkill(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && skill.trim()) { e.preventDefault(); set({ skills: [...d.skills, skill.trim()] }); setSkill("") } }} placeholder={tr({ ar: "اكتب مهارة ثم Enter", en: "Type a skill, then Enter" })} className="h-11" enterKeyHint="done" />
              </Field>
            </>
          )}
          {step === 4 && (
            <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
              <span className="text-xl font-semibold">{d.title || tr({ ar: "بدون مسمى", en: "Untitled" })}</span>
              <span className="text-muted-foreground">{tr(CITIES[d.city])} · {tr(WORK_TYPES[d.type])} · {tr(LEVELS[d.level])}</span>
              <span className="font-medium tabular">{sarRange(lang, d.salary[0], d.salary[1])}</span>
              {d.summary && <p className="leading-relaxed text-ink-soft">{d.summary}</p>}
              {d.skills.length > 0 && <div className="flex flex-wrap gap-1.5">{d.skills.map((s) => <span key={s} className="rounded-full border px-3 py-1 text-sm" dir="ltr">{s}</span>)}</div>}
              <p className="text-sm text-muted-foreground">{tr({ ar: "يراجع فريق موك هب الإعلان قبل نشره، عادةً خلال ساعات.", en: "MockHub's team reviews the post before it goes live, usually within hours." })}</p>
            </div>
          )}
        </div>
      </AutoHeight>
      {/* Phones and tablets: the step buttons stay in reach, in a solid bar above the bottom nav. */}
      <div className="-mx-4 flex flex-wrap items-center justify-between gap-3 px-4 max-lg:sticky max-lg:bottom-[var(--bottom-nav-h,calc(4rem+env(safe-area-inset-bottom)))] max-lg:z-20 max-lg:border-t max-lg:bg-background max-lg:py-3 md:-mx-8 md:px-8 lg:mx-0 lg:px-0">
        <Button variant="ghost" className="h-11 rounded-full px-4" onClick={() => saveDraft()}>{tr({ ar: "حفظ كمسودة", en: "Save draft" })}</Button>
        <div className="flex gap-2">
          {step > 0 && <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setStep(step - 1)}>{tr({ ar: "السابق", en: "Back" })}</Button>}
          {step < STEPS.length - 1 ? (
            <Button className="h-11 rounded-full px-7" disabled={!canNext} onClick={() => { saveDraft(true); setStep(step + 1) }}>{tr({ ar: "التالي", en: "Next" })}</Button>
          ) : (
            <Button
              className="h-11 rounded-full px-7"
              onClick={() => {
                saveJob(idFor(), d, "review")
                track("job_posted", { title: d.title, city: d.city })
                toast(tr(editing ? { ar: "أُرسلت التعديلات للمراجعة", en: "Changes sent for review" } : { ar: "أُرسل الإعلان للمراجعة", en: "Job sent for review" }))
                router.push("/company/jobs")
              }}
            >
              {tr({ ar: "أرسل للمراجعة", en: "Submit for review" })}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

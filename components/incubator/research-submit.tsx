"use client"

import { SignInButton } from "@/components/auth/sign-in-button"

import * as React from "react"
import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height"
import { useKept } from "@/components/jobs-public/use-kept"
import { useLang, useT } from "@/components/providers/lang"
import { UNIVERSITIES } from "@/lib/data"
import { PARTNER_WANTS, READINESS, RESEARCH_FIELDS, RESEARCH_KINDS, type ResearchSubmission } from "@/lib/data/incubator"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

type Draft = Omit<ResearchSubmission, "id" | "at" | "status">
const EMPTY_DRAFT: Draft = { kind: "", title: "", field: "", university: "", researchers: "", summary: "", readiness: "", wants: [] }
const EMPTY_LIST: ResearchSubmission[] = []

export function useResearchSubmissions() {
  return useKept<ResearchSubmission[]>("researchSubmissions", EMPTY_LIST)
}

/** Submit research step by step. It is kept on the account as "under review". */
export function ResearchSubmit() {
  const tr = useT()
  const lang = useLang()
  const { account, set } = useResearchSubmissions()
  const draft = useKept<Draft | null>("researchDraft", null)
  const [step, setStep] = React.useState(0)
  const [a, setA] = React.useState<Draft>(EMPTY_DRAFT)
  const [done, setDone] = React.useState(false)
  const loaded = React.useRef(false)
  React.useEffect(() => {
    if (loaded.current || account === undefined) return
    loaded.current = true
    const uni = account?.university && UNIVERSITIES.some((u) => u.id === account.university) ? account.university : ""
    setA({ ...EMPTY_DRAFT, university: uni, ...(draft.value ?? {}) })
  }, [account, draft.value])
  const put = <K extends keyof Draft>(k: K, v: Draft[K]) => setA((x) => ({ ...x, [k]: v }))
  const total = 4

  // Reserve the signed-out card's height until the browser knows who is signed in (no jump).
  if (account === undefined) return <div aria-hidden className="min-h-40 rounded-3xl border bg-card" />
  if (account === null)
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7">
        <p className="text-lg">{tr({ ar: "سجّل الدخول بحسابك في موك هب لتقديم بحثك ومتابعته.", en: "Sign in with your MockHub account to submit your research and follow it." })}</p>
        <SignInButton product="incubator" />
      </div>
    )

  if (done)
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-6" /></span>
        <h2 className="text-2xl font-semibold">{tr({ ar: "وصل بحثك، وهو الآن قيد المراجعة", en: "Your research is in, and now under review" })}</h2>
        <p className="text-muted-foreground">{tr({ ar: "يراجعه فريق الحاضنة مع الجامعة خلال أسبوعين، ثم يظهر في الأبحاث الجاهزة للشراكة.", en: "The incubator team reviews it with the university within two weeks; then it appears in research ready for partners." })}</p>
        <Button render={<Link href="/research" />} className="h-11 rounded-full px-6">{tr({ ar: "أبحاثي المقدمة", en: "My submitted research" })}</Button>
      </div>
    )

  const can = step === 0 ? !!a.kind : step === 1 ? a.title.trim().length > 3 && !!a.field && !!a.university : step === 2 ? a.summary.trim().length > 10 && !!a.readiness : a.wants.length > 0
  const submit = () => {
    const entry: ResearchSubmission = { ...a, title: a.title.trim(), id: `rs-${Date.now().toString(36)}`, at: Date.now(), status: "review" }
    set((prev) => [entry, ...prev])
    draft.set(null)
    track("incubator_application", { kind: "research", type: a.kind, field: a.field })
    setDone(true)
  }

  return (
    <div className="flex flex-col gap-6 rounded-3xl border bg-card p-6 md:p-8">
      <div className="flex items-center gap-3">
        <Progress value={((step + 1) / total) * 100} className="h-1.5 flex-1" aria-hidden />
        <span className="text-sm tabular text-muted-foreground">{lang === "ar" ? `الخطوة ${step + 1} من ${total}` : `Step ${step + 1} of ${total}`}</span>
      </div>
      <AutoHeight deps={[step]}>
        <div className="flex flex-col gap-4 p-0.5">
          {step === 0 && (
            <>
              <h2 className="text-2xl font-semibold">{tr({ ar: "ما نوع البحث؟", en: "What kind of research is it?" })}</h2>
              {RESEARCH_KINDS.map((k) => (
                <button key={k.id} type="button" role="radio" aria-checked={a.kind === k.id} onClick={() => put("kind", k.id)} className={cn("flex flex-col gap-1 rounded-2xl border p-4 text-start", a.kind === k.id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
                  <span className="font-semibold">{tr(k.label)}</span>
                  <span className="text-sm text-muted-foreground">{tr(k.line)}</span>
                </button>
              ))}
            </>
          )}
          {step === 1 && (
            <>
              <h2 className="text-2xl font-semibold">{tr({ ar: "عنوان البحث ومن يقف خلفه", en: "The title, and who's behind it" })}</h2>
              <Field><FieldLabel htmlFor="rs-title">{tr({ ar: "العنوان", en: "Title" })}</FieldLabel><Input id="rs-title" value={a.title} onChange={(e) => put("title", e.target.value)} className="h-12" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="rs-field">{tr({ ar: "المجال", en: "Field" })}</FieldLabel>
                  <SelectField id="rs-field" value={a.field || undefined} onValueChange={(v) => put("field", v)} placeholder={tr({ ar: "اختر المجال", en: "Choose a field" })} options={RESEARCH_FIELDS.map((f) => ({ value: f.id, label: tr(f.label) }))} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="rs-uni">{tr({ ar: "الجامعة", en: "University" })}</FieldLabel>
                  <SelectField id="rs-uni" value={a.university || undefined} onValueChange={(v) => put("university", v)} placeholder={tr({ ar: "اختر الجامعة", en: "Choose a university" })} options={UNIVERSITIES.map((u) => ({ value: u.id, label: tr(u.name) }))} />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="rs-people">{tr({ ar: "الباحثون", en: "Researchers" })}</FieldLabel>
                <Input id="rs-people" value={a.researchers} onChange={(e) => put("researchers", e.target.value)} className="h-11" placeholder={tr({ ar: "د. سامي العبدالقادر، م. نورة الجبر", en: "Dr. Sami Alabdulqader, Eng. Noura Aljabr" })} />
                <FieldDescription>{tr({ ar: "افصل بين الأسماء بفاصلة.", en: "Separate names with commas." })}</FieldDescription>
              </Field>
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="text-2xl font-semibold">{tr({ ar: "ماذا وجدتم، وأين وصلتم؟", en: "What did you find, and how far along is it?" })}</h2>
              <Field>
                <FieldLabel htmlFor="rs-summary">{tr({ ar: "الملخص", en: "Summary" })}</FieldLabel>
                <Textarea id="rs-summary" rows={5} value={a.summary} onChange={(e) => put("summary", e.target.value)} />
                <FieldDescription>{tr({ ar: "المشكلة، والنتيجة بالأرقام، ومن يستفيد منها.", en: "The problem, the result in numbers, and who benefits." })}</FieldDescription>
              </Field>
              <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={tr({ ar: "الجاهزية", en: "Readiness" })}>
                {READINESS.map((r) => <button key={r.id} type="button" role="radio" aria-checked={a.readiness === r.id} onClick={() => put("readiness", r.id)} className={cn("min-h-12 rounded-2xl border px-3", a.readiness === r.id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>{tr(r.label)}</button>)}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <h2 className="text-2xl font-semibold">{tr({ ar: "أي شراكة تبحثون عنها؟", en: "What kind of partner are you looking for?" })}</h2>
              <p className="text-muted-foreground">{tr({ ar: "اختر ما يناسب، ويمكن أكثر من واحد.", en: "Choose all that fit." })}</p>
              <div className="grid grid-cols-2 gap-2">
                {PARTNER_WANTS.map((w) => {
                  const on = a.wants.includes(w.id)
                  return <button key={w.id} type="button" aria-pressed={on} onClick={() => put("wants", on ? a.wants.filter((x) => x !== w.id) : [...a.wants, w.id])} className={cn("min-h-12 rounded-2xl border px-3", on ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>{tr(w.label)}</button>
                })}
              </div>
              {a.title && (
                <dl className="mt-2 grid gap-2 rounded-2xl bg-muted p-4 text-sm">
                  <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{tr({ ar: "العنوان", en: "Title" })}</dt><dd className="text-end font-medium">{a.title}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{tr({ ar: "النوع", en: "Kind" })}</dt><dd>{tr(RESEARCH_KINDS.find((k) => k.id === a.kind)?.label ?? "")}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{tr({ ar: "الجامعة", en: "University" })}</dt><dd className="text-end">{tr(UNIVERSITIES.find((u) => u.id === a.university)?.short ?? "")}</dd></div>
                </dl>
              )}
            </>
          )}
        </div>
      </AutoHeight>
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" className="h-11 rounded-full px-4" onClick={() => draft.set(a)}>{tr({ ar: "حفظ كمسودة", en: "Save draft" })}</Button>
        <div className="flex gap-2">
          {step > 0 && <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setStep(step - 1)}>{tr({ ar: "السابق", en: "Back" })}</Button>}
          <Button className="h-11 rounded-full px-7" disabled={!can} onClick={() => { if (step < total - 1) { draft.set(a); setStep(step + 1) } else submit() }}>
            {step < total - 1 ? tr({ ar: "التالي", en: "Next" }) : tr({ ar: "أرسل البحث", en: "Submit research" })}
          </Button>
        </div>
      </div>
    </div>
  )
}

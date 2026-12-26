"use client"

import * as React from "react"
import Link from "next/link"
import { Check } from "lucide-react"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { PROGRAMMES } from "@/lib/data/incubator"
import { track } from "@/lib/track"
import { useStepReveal } from "@/lib/use-step-reveal"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { cn } from "@/lib/utils"

const STAGES = [
  { id: "idea", label: { ar: "فكرة", en: "An idea" } },
  { id: "prototype", label: { ar: "نموذج أولي", en: "A prototype" } },
  { id: "customers", label: { ar: "أول عملاء", en: "First customers" } },
  { id: "revenue", label: { ar: "إيرادات منتظمة", en: "Regular revenue" } },
]

const CHOICE = "rounded-2xl border transition-colors hover:border-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
const CHOSEN = "border-foreground bg-secondary-soft hover:border-foreground"

function Dot({ on }: { on: boolean }) {
  return <span aria-hidden className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border", on ? "border-foreground bg-foreground text-background" : "border-stone")}>{on && <Check className="size-3" />}</span>
}

/** Apply step by step; leaving keeps a draft. Tracked from "My application". */
export function ApplyFlow() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const gate = useSignInGate("incubator")
  const saved = (account?.answers?.incubator ?? {}) as Record<string, string>
  const [step, setStep] = React.useState(0)
  const [a, setA] = React.useState<Record<string, string>>({})
  const [done, setDone] = React.useState(false)
  const ref = useStepReveal(done ? "done" : step, { keepTyping: true })
  const [savedAt, setSavedAt] = React.useState(false)
  // A draft saved on the account comes back once the browser knows who is signed in.
  const restored = React.useRef(false)
  React.useEffect(() => {
    if (restored.current || !account) return
    restored.current = true
    if (Object.keys(saved).length) setA((x) => ({ ...saved, ...x }))
  }, [account]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k: string, v: string) => { setA((x) => ({ ...x, [k]: v })); setSavedAt(false) }
  const keep = (next: Record<string, string>) => {
    if (!account) return
    updateAccount((acc) => ({ answers: { ...acc.answers, incubator: next } }))
    setSavedAt(true)
  }
  const submit = () =>
    gate.require(
      () => {
        track("incubator_application", { track: a.track, stage: a.stage })
        updateAccount((acc) => ({ answers: { ...acc.answers, incubator: { ...a, submitted: "1" } } }))
        setDone(true)
      },
      { title: { ar: "سجّل الدخول لإرسال طلبك", en: "Sign in to send your application" }, line: { ar: "يُرسل طلبك بما كتبته، وتتابعه من «طلبي».", en: "Your application goes out as you wrote it; follow it from \"My application\"." } },
    )
  const total = 4

  // The form is open to everyone (and renders the same before and after the browser knows who is signed in);
  // sending, and saving a draft, ask for an account in the sign-in sheet.
  if (done)
    return (
      <div ref={ref} role="status" className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-6" /></span>
        <h2 className="text-2xl font-semibold">{tr({ ar: "وصل طلبك إلى الحاضنة", en: "Your application reached the incubator" })}</h2>
        <p className="text-muted-foreground">{tr({ ar: "نرد خلال أسبوعين. تابع حالته من «طلبي».", en: "We reply within two weeks. Follow it from \"My application\"." })}</p>
        <Button render={<Link href="/my" />} className="h-11 rounded-full px-6">{tr({ ar: "طلبي", en: "My application" })}</Button>
      </div>
    )

  const can = step === 0 ? !!a.track : step === 1 ? (a.name ?? "").trim().length > 1 : step === 2 ? !!a.stage : true
  return (
    <div ref={ref} className="flex flex-col gap-6 rounded-3xl border bg-card p-6 md:p-8">
      <div className="flex items-center gap-3">
        <Progress value={((step + 1) / total) * 100} className="h-1.5 flex-1" aria-hidden />
        <span className="text-sm tabular text-muted-foreground" aria-live="polite">{lang === "ar" ? `الخطوة ${step + 1} من ${total}` : `Step ${step + 1} of ${total}`}</span>
      </div>
      <AutoHeight deps={[step]}>
        <div className="flex flex-col gap-4 p-0.5">
          {step === 0 && (
            <>
              <h2 id="ap-q0" className="text-2xl font-semibold">{tr({ ar: "أي مسار يناسبك؟", en: "Which track fits you?" })}</h2>
              <div role="radiogroup" aria-labelledby="ap-q0" className="flex flex-col gap-2">
                {PROGRAMMES.map((p) => (
                  <button key={p.id} type="button" role="radio" aria-checked={a.track === p.id} onClick={() => set("track", p.id)} className={cn(CHOICE, "flex items-start gap-3 p-4 text-start", a.track === p.id && CHOSEN)}>
                    <Dot on={a.track === p.id} />
                    <span className="flex flex-col gap-1">
                      <span className="font-semibold">{tr(p.title)}</span>
                      <span className="text-sm text-muted-foreground">{tr(p.who)} · <span className="tabular">{tr(p.length)}</span></span>
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <h2 className="text-2xl font-semibold">{tr({ ar: "ما اسم المشروع، وما المشكلة التي يحلها؟", en: "What's the project called, and what problem does it solve?" })}</h2>
              <Field>
                <FieldLabel htmlFor="ap-name">{tr({ ar: "اسم المشروع", en: "Project name" })}</FieldLabel>
                <Input id="ap-name" value={a.name ?? ""} onChange={(e) => set("name", e.target.value)} className="h-12" enterKeyHint="next" />
              </Field>
              <Field>
                <FieldLabel htmlFor="ap-problem">{tr({ ar: "المشكلة ومن يعاني منها", en: "The problem, and who has it" })}</FieldLabel>
                <Textarea id="ap-problem" rows={4} value={a.problem ?? ""} onChange={(e) => set("problem", e.target.value)} />
                <FieldDescription>{tr({ ar: "جملتان أو ثلاث تكفي. مثال: مزارع النخيل في الأحساء تهدر ثلث مياه الري لأن…", en: "Two or three sentences are enough. For example: palm farms in Al-Ahsa waste a third of their water because…" })}</FieldDescription>
              </Field>
            </>
          )}
          {step === 2 && (
            <>
              <h2 id="ap-q2" className="text-2xl font-semibold">{tr({ ar: "أين وصلت؟", en: "How far along are you?" })}</h2>
              <div role="radiogroup" aria-labelledby="ap-q2" className="grid grid-cols-2 gap-2">
                {STAGES.map((s) => <button key={s.id} type="button" role="radio" aria-checked={a.stage === s.id} onClick={() => set("stage", s.id)} className={cn(CHOICE, "flex min-h-12 items-center gap-3 px-4 text-start", a.stage === s.id && CHOSEN)}><Dot on={a.stage === s.id} />{tr(s.label)}</button>)}
              </div>
              <p className="text-sm text-muted-foreground">{tr({ ar: "كل المراحل مرحّب بها؛ المرحلة تحدد البرنامج لا القبول.", en: "Every stage is welcome; the stage decides the programme, not the answer." })}</p>
            </>
          )}
          {step === 3 && (
            <>
              <h2 className="text-2xl font-semibold">{tr({ ar: "من في الفريق، وماذا تحتاجون؟", en: "Who's on the team, and what do you need?" })}</h2>
              <Field>
                <FieldLabel htmlFor="ap-team">{tr({ ar: "الفريق: الأسماء والأدوار", en: "The team: names and roles" })}</FieldLabel>
                <Textarea id="ap-team" rows={3} value={a.team ?? ""} onChange={(e) => set("team", e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor="ap-need">{tr({ ar: "ما الذي تحتاجونه من الحاضنة؟", en: "What do you need from the incubator?" })}</FieldLabel>
                <Textarea id="ap-need" rows={3} value={a.need ?? ""} onChange={(e) => set("need", e.target.value)} />
                <FieldDescription>{tr({ ar: "مرشد، تمويل، شريك صناعي، مكتب…", en: "A mentor, funding, an industry partner, an office…" })}</FieldDescription>
              </Field>
            </>
          )}
        </div>
      </AutoHeight>
      <div className="flex items-center justify-between gap-3 border-t pt-5">
        {savedAt ? (
          <span role="status" className="flex items-center gap-1.5 px-1 text-sm text-muted-foreground"><Check className="size-4 text-success" aria-hidden />{tr({ ar: "حُفظت المسودة", en: "Draft saved" })}</span>
        ) : (
          <Button variant="ghost" className="h-11 rounded-full px-4" onClick={() => gate.require(() => { updateAccount((acc) => ({ answers: { ...acc.answers, incubator: a } })); setSavedAt(true) }, { title: { ar: "سجّل الدخول لحفظ المسودة", en: "Sign in to save the draft" } })}>{tr({ ar: "حفظ كمسودة", en: "Save draft" })}</Button>
        )}
        <div className="flex gap-2">
          {step > 0 && <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setStep(step - 1)}>{tr({ ar: "السابق", en: "Back" })}</Button>}
          <Button className="h-11 rounded-full px-7" disabled={!can} onClick={() => {
            keep(a)
            if (step < total - 1) setStep(step + 1)
            else submit()
          }}>{step < total - 1 ? tr({ ar: "التالي", en: "Next" }) : tr({ ar: "أرسل الطلب", en: "Send application" })}</Button>
        </div>
      </div>
    </div>
  )
}

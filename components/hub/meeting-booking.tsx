"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { useLang, useT } from "@/components/providers/lang"
import { track } from "@/lib/track"
import { useStepReveal } from "@/lib/use-step-reveal"
import { cn } from "@/lib/utils"

const INTERESTS = [
  { id: "group", label: { ar: "مجموعة موك هب ككل", en: "MockHub Group as a whole" } },
  { id: "jobs", label: { ar: "وظائف موك هب", en: "MockHub Jobs" } },
  { id: "seerah", label: { ar: "سيرة موك هب والستاند", en: "Seerah and the Stand" } },
  { id: "incubator", label: { ar: "محفظة الحاضنة", en: "The incubator portfolio" } },
  { id: "rihlati", label: { ar: "رحلاتي", en: "Rihlati" } },
]
const UNI_INTERESTS = [
  { id: "need", label: { ar: "الاحتياج الفعلي ومؤشرات الأداء", en: "Actual need and indicators" } },
  { id: "value", label: { ar: "القيمة السوقية للخريجين", en: "Graduates' market value" } },
  { id: "research", label: { ar: "الأبحاث والاحتضان", en: "Research and incubation" } },
  { id: "coop", label: { ar: "التدريب التعاوني", en: "Co-op training" } },
]
/* The calendar (and its date library) loads with step 2; its box holds the size meanwhile. */
const MeetingCalendar = dynamic(() => import("@/components/hub/meeting-calendar").then((m) => m.MeetingCalendar), { ssr: false, loading: () => <div className="h-[22rem] w-full rounded-2xl border md:w-[19.5rem]" aria-hidden /> })
const TIMES = ["10:00", "11:30", "13:00", "14:30"]

/** Book a meeting with MockHub, one step at a time, then a calm confirmation. */
export function MeetingBooking({ purpose = "investor" }: { purpose?: "investor" | "universities" }) {
  const interests = purpose === "universities" ? UNI_INTERESTS : INTERESTS
  const tr = useT()
  const lang = useLang()
  const [step, setStep] = React.useState(0)
  const [interest, setInterest] = React.useState<string[]>([])
  const [day, setDay] = React.useState<Date | undefined>()
  const [time, setTime] = React.useState<string | null>(null)
  const [mode, setMode] = React.useState<"video" | "office">("video")
  const [form, setForm] = React.useState({ name: "", org: "", email: "", phone: "" })
  const [sent, setSent] = React.useState(false)
  const steps = 3
  const ref = useStepReveal(sent ? "sent" : step)

  if (sent) {
    return (
      <div ref={ref} role="status" className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-6" /></span>
        <h3 className="text-2xl font-semibold">{purpose === "universities" ? tr({ ar: "أُرسل طلب العرض إلى فريق موك هب", en: "Your walkthrough request was sent to MockHub's team" }) : tr({ ar: "أُرسل طلب اجتماعك إلى مجموعة موك هب", en: "Your meeting request was sent to MockHub Group" })}</h3>
        <p className="leading-relaxed text-muted-foreground">
          {purpose === "universities"
            ? tr({ ar: "سيؤكد فريق موك هب موعد العرض على بريدك خلال يوم عمل، ونعرض لكم مساحة الجامعة بأرقامها.", en: "MockHub's team will confirm the time by email within a working day, and walk you through the university space with its figures." })
            : tr({ ar: "سيؤكد فريق موك هب الموعد على بريدك خلال يوم عمل. بعد الاجتماع، إن اتفقنا على الاستثمار نرسل لك دعوة إلى مساحة المستثمر.", en: "MockHub's team will confirm the time by email within a working day. If we agree on an investment after the meeting, we'll invite you to the investor space." })}
        </p>
        <dl className="grid w-full gap-2 rounded-2xl bg-muted p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-muted-foreground">{tr({ ar: "الموعد", en: "Time" })}</dt><dd className="font-medium">{day?.toLocaleDateString(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { weekday: "long", day: "numeric", month: "long" })} · {time}</dd></div>
          <div><dt className="text-muted-foreground">{tr({ ar: "الطريقة", en: "Format" })}</dt><dd className="font-medium">{mode === "video" ? tr({ ar: "اجتماع مرئي", en: "Video meeting" }) : tr({ ar: "في مكتب موك هب، الرياض", en: "At MockHub's office, Riyadh" })}</dd></div>
        </dl>
      </div>
    )
  }

  const canNext = step === 0 ? interest.length > 0 : step === 1 ? !!day && !!time : form.name && /\S+@\S+\.\S+/.test(form.email)

  return (
    <div ref={ref} className="flex flex-col gap-6 rounded-3xl border bg-card p-6 md:p-8">
      <div className="flex items-center gap-3">
        <Progress value={((step + 1) / steps) * 100} className="h-1.5 flex-1" aria-hidden />
        <span className="text-sm tabular text-muted-foreground">{lang === "ar" ? `${step + 1} من ${steps}` : `${step + 1} of ${steps}`}</span>
      </div>
      <div>
        <div className="p-0.5">
          {step === 0 && (
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-4 text-2xl font-semibold">{purpose === "universities" ? tr({ ar: "ما الذي تودون رؤيته في العرض؟", en: "What would you like to see?" }) : tr({ ar: "ما الذي يهمك في موك هب؟", en: "What interests you in MockHub?" })}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {interests.map((i) => {
                  const on = interest.includes(i.id)
                  return (
                    <button key={i.id} type="button" aria-pressed={on} onClick={() => { setInterest(on ? interest.filter((x) => x !== i.id) : [...interest, i.id]); void import("@/components/hub/meeting-calendar") }} className={cn("flex min-h-12 items-center gap-3 rounded-xl border px-4 text-start transition-colors", on ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
                      <span className={cn("flex size-5 shrink-0 items-center justify-center rounded border", on && "border-foreground bg-foreground text-background")}>{on && <Check className="size-3.5" />}</span>
                      {tr(i.label)}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}
          {step === 1 && (
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-4 text-2xl font-semibold">{tr({ ar: "اختر يوماً ووقتاً", en: "Choose a day and time" })}</legend>
              <div className="grid gap-5 md:grid-cols-[auto_1fr]">
                <MeetingCalendar lang={lang} day={day} onSelect={setDay} />
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    {TIMES.map((t) => (
                      <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)} className={cn("h-12 rounded-xl border tabular transition-colors", time === t ? "border-foreground bg-foreground text-background" : "hover:bg-muted")} dir="ltr">
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {(["video", "office"] as const).map((m) => (
                      <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={cn("min-h-12 rounded-xl border px-3 text-sm transition-colors", mode === m ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
                        {m === "video" ? tr({ ar: "اجتماع مرئي", en: "Video meeting" }) : tr({ ar: "في مكتبنا بالرياض", en: "At our Riyadh office" })}
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{tr({ ar: "بتوقيت الرياض. أيام العمل من الأحد إلى الخميس.", en: "Riyadh time. Working days Sunday to Thursday." })}</p>
                </div>
              </div>
            </fieldset>
          )}
          {step === 2 && (
            <fieldset className="flex flex-col gap-4">
              <legend className="mb-4 text-2xl font-semibold">{tr({ ar: "بياناتك للتواصل", en: "Your contact details" })}</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field><FieldLabel htmlFor="m-name">{tr({ ar: "الاسم", en: "Name" })}</FieldLabel><Input id="m-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11" /></Field>
                <Field><FieldLabel htmlFor="m-org">{tr({ ar: "الجهة الاستثمارية", en: "Firm" })}</FieldLabel><Input id="m-org" autoComplete="organization" value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} className="h-11" /></Field>
                <Field><FieldLabel htmlFor="m-email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel><Input id="m-email" type="email" dir="ltr" inputMode="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11" /></Field>
                <Field><FieldLabel htmlFor="m-phone">{tr({ ar: "الجوال", en: "Mobile" })}</FieldLabel><Input id="m-phone" type="tel" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="+966" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-11" /></Field>
              </div>
            </fieldset>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Button variant="outline" className="h-11 rounded-full px-5" disabled={step === 0} onClick={() => setStep(step - 1)}>{tr({ ar: "السابق", en: "Back" })}</Button>
        <Button
          className="h-11 rounded-full px-7"
          disabled={!canNext}
          onClick={() => {
            if (step < steps - 1) setStep(step + 1)
            else {
              // The request goes to MockHub's own admin (investor pipeline), so staff can confirm the time and later invite them.
              track("meeting_request", { purpose, interest, mode, org: form.org, name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim(), day: day ? day.toISOString().slice(0, 10) : undefined, time })
              setSent(true)
            }
          }}
        >
          {step < steps - 1 ? tr({ ar: "التالي", en: "Next" }) : tr({ ar: "أرسل الطلب", en: "Send request" })}
        </Button>
      </div>
    </div>
  )
}

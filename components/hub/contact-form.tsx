"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useT } from "@/components/providers/lang"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"
import type { Txt } from "@/lib/i18n"
import { checkForm, NEED } from "@/components/hub/form-check"

const CONTACT_TYPES = ["enquiry", "support", "partnership", "suggestion"] as const
export type ContactType = (typeof CONTACT_TYPES)[number]

const TYPES: Record<ContactType, { label: { ar: string; en: string }; line: { ar: string; en: string }; reply: { ar: string; en: string }; hint: { ar: string; en: string } }> = {
  enquiry: {
    label: { ar: "استفسار", en: "Enquiry" },
    line: { ar: "عن موك هب أو أحد منتجاتها", en: "About MockHub or one of its products" },
    reply: { ar: "خلال يوم عمل", en: "within a working day" },
    hint: { ar: "ما الذي تودّ معرفته؟", en: "What would you like to know?" },
  },
  support: {
    label: { ar: "دعم", en: "Support" },
    line: { ar: "مشكلة في حسابك أو بطاقتك", en: "A problem with your account or card" },
    reply: { ar: "خلال يوم عمل", en: "within a working day" },
    hint: { ar: "اكتب ما حدث، والبريد المرتبط بحسابك إن اختلف.", en: "Tell us what happened, and your account's email if it's different." },
  },
  partnership: {
    label: { ar: "شراكة", en: "Partnership" },
    line: { ar: "جهة تودّ العمل مع موك هب", en: "An organisation that wants to work with MockHub" },
    reply: { ar: "خلال يوم عمل", en: "within a working day" },
    hint: { ar: "عرّفنا بجهتك وبفكرة الشراكة.", en: "Tell us about your organisation and the idea." },
  },
  suggestion: {
    label: { ar: "اقتراح", en: "Suggestion" },
    line: { ar: "فكرة تحسّن تجربتك", en: "An idea that would make things better" },
    reply: { ar: "عند الحاجة، ونقرأ كل اقتراح", en: "when needed; we read every suggestion" },
    hint: { ar: "ما الذي تقترحه، ولماذا؟", en: "What do you suggest, and why?" },
  },
}

export function ContactForm({ initial = "enquiry" }: { initial?: ContactType }) {
  const tr = useT()
  const [type, setType] = React.useState<ContactType>(initial)
  const [sent, setSent] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, Txt>>({})
  const clear = (k: string) => { if (errors[k]) setErrors((e) => { const next = { ...e }; delete next[k]; return next }) }
  const t = TYPES[type]
  if (sent)
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7 md:p-9">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-6" /></span>
        <div className="flex flex-col gap-1.5">
          <p className="text-2xl font-semibold">{tr({ ar: "وصلت رسالتك", en: "Your message arrived" })}</p>
          <p className="leading-relaxed text-muted-foreground">{tr({ ar: "نرسل الرد إلى بريدك ", en: "We'll reply to your email " })}{tr(t.reply)}.</p>
        </div>
        <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setSent(false)}>{tr({ ar: "أرسل رسالة أخرى", en: "Send another message" })}</Button>
      </div>
    )
  return (
    <form className="grid gap-6 rounded-3xl border bg-card p-6 md:p-8" noValidate onSubmit={(e) => {
      e.preventDefault()
      const found = checkForm(e.currentTarget, [{ name: "name", need: NEED.name }, { name: "email", kind: "email", need: NEED.email }, { name: "message", need: NEED.message }])
      setErrors(found)
      if (Object.keys(found).length) return
      track("contact", { type })
      setSent(true)
    }}>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-3 text-lg font-semibold">{tr({ ar: "بماذا نساعدك؟", en: "What can we help with?" })}</legend>
        <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
          {CONTACT_TYPES.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={type === id}
              onClick={() => setType(id)}
              className={cn("flex min-h-16 flex-col justify-center gap-0.5 rounded-2xl border px-4 py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", type === id ? "border-foreground bg-secondary-soft" : "hover:border-foreground/40 hover:bg-muted")}
            >
              <span className="font-medium">{tr(TYPES[id].label)}</span>
              <span className="text-sm text-muted-foreground">{tr(TYPES[id].line)}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="ct-name">{tr({ ar: "الاسم", en: "Name" })}</FieldLabel>
          <Input id="ct-name" name="name" required autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "ct-name-error" : undefined} onChange={() => clear("name")} className="h-11" />
          {errors.name && <FieldError id="ct-name-error">{tr(errors.name)}</FieldError>}
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="ct-email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel>
          <Input id="ct-email" name="email" type="email" dir="ltr" inputMode="email" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "ct-email-error" : undefined} onChange={() => clear("email")} className="h-11" />
          {errors.email && <FieldError id="ct-email-error">{tr(errors.email)}</FieldError>}
        </Field>
      </div>
      <Field data-invalid={!!errors.message}>
        <FieldLabel htmlFor="ct-msg">{tr({ ar: "الرسالة", en: "Message" })}</FieldLabel>
        <Textarea id="ct-msg" name="message" rows={5} required className="min-h-36" aria-invalid={!!errors.message} aria-describedby={errors.message ? "ct-msg-error" : "ct-msg-hint"} onChange={() => clear("message")} />
        {errors.message ? <FieldError id="ct-msg-error">{tr(errors.message)}</FieldError> : <FieldDescription id="ct-msg-hint">{tr(t.hint)}</FieldDescription>}
      </Field>
      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm text-muted-foreground">{tr({ ar: "نردّ ", en: "We reply " })}{tr(t.reply)}.</span>
        <Button type="submit" className="h-12 w-full rounded-full sm:w-fit sm:px-8">{tr({ ar: "أرسل الرسالة", en: "Send message" })}</Button>
      </div>
    </form>
  )
}

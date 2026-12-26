"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SelectField } from "@/components/ui/select-field"
import { useT } from "@/components/providers/lang"
import { SAUDI_UNIVERSITIES } from "@/lib/data/saudi-universities"
import { JOIN_ROLES } from "@/lib/data/education"
import { track } from "@/lib/track"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * «سجّل اهتمام جامعتك»: open to everyone. The university office space stays
 * invite-only: this form asks, MockHub invites. It reaches admin «الجامعات» as a
 * join request.
 */
export function UniversityJoinForm({ id = "join" }: { id?: string }) {
  const tr = useT()
  const [uni, setUni] = React.useState<string | undefined>()
  const [other, setOther] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [contact, setContact] = React.useState("")
  const [role, setRole] = React.useState<string | undefined>("careers")
  const [message, setMessage] = React.useState("")
  const [tried, setTried] = React.useState(false)
  const [sent, setSent] = React.useState(false)

  const emailOk = EMAIL.test(email.trim())
  const ok = !!uni && (uni !== "other" || other.trim().length > 2) && emailOk && contact.trim().length > 1 && !!role

  if (sent)
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-[2rem] border bg-card p-7 md:p-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-5" /></span>
        <p className="text-lg font-semibold">{tr({ ar: "وصل طلب جامعتك إلى فريق موك هب", en: "Your university's request reached MockHub's team" })}</p>
        <p className="leading-relaxed text-muted-foreground">{tr({ ar: "نتحقق من البريد الرسمي، ثم نرسل دعوة إلى المسؤول لفتح مساحة الجامعة. يصلك ردنا خلال يومي عمل.", en: "We check the official email, then send the contact an invitation to open the university's space. You'll hear from us within two working days." })}</p>
      </div>
    )

  const options = [
    ...SAUDI_UNIVERSITIES.map((u) => ({ value: u.id, label: tr(u.name) })),
    { value: "other", label: tr({ ar: "جامعة أو كلية أخرى", en: "Another university or college" }) },
  ]

  return (
    <form
      id={id}
      noValidate
      className="grid scroll-mt-24 gap-4 rounded-[2rem] border bg-card p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!ok) return
        track("verification_request", { kind: "university_join", university: uni, name: uni === "other" ? other.trim() : undefined, email: email.trim().toLowerCase(), contact: contact.trim(), role, message: message.trim().slice(0, 400) || undefined })
        setSent(true)
      }}
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-xl font-semibold">{tr({ ar: "سجّل اهتمام جامعتك", en: "Register your university's interest" })}</h3>
        <p className="text-sm text-muted-foreground">{tr({ ar: "يتواصل فريق موك هب مع المسؤول الرسمي ويدعوه إلى مساحة الجامعة.", en: "MockHub's team contacts the official and invites them to the university's space." })}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={tried && !uni}>
          <FieldLabel htmlFor="j-uni">{tr({ ar: "الجامعة", en: "University" })}</FieldLabel>
          <SelectField id="j-uni" value={uni} onValueChange={setUni} options={options} placeholder={tr({ ar: "اختر جامعتك", en: "Choose your university" })} invalid={tried && !uni} title={tr({ ar: "الجامعة", en: "University" })} />
          {tried && !uni && <FieldError>{tr({ ar: "اختر الجامعة", en: "Choose the university" })}</FieldError>}
        </Field>
        {uni === "other" ? (
          <Field data-invalid={tried && other.trim().length < 3}>
            <FieldLabel htmlFor="j-other">{tr({ ar: "اسم الجامعة أو الكلية", en: "University or college name" })}</FieldLabel>
            <Input id="j-other" value={other} onChange={(e) => setOther(e.target.value)} autoComplete="organization" className="h-11" />
          </Field>
        ) : (
          <Field>
            <FieldLabel htmlFor="j-role">{tr({ ar: "الجهة", en: "Office" })}</FieldLabel>
            <SelectField id="j-role" value={role} onValueChange={setRole} options={JOIN_ROLES.map((r) => ({ value: r.id, label: tr(r.label) }))} />
          </Field>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={tried && !emailOk}>
          <FieldLabel htmlFor="j-email">{tr({ ar: "البريد الرسمي", en: "Official email" })}</FieldLabel>
          <Input id="j-email" type="email" dir="ltr" inputMode="email" autoComplete="email" enterKeyHint="next" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@iau.example.com" aria-invalid={tried && !emailOk} className="h-11 rtl:text-right" />
          {tried && !emailOk ? <FieldError>{tr({ ar: "اكتب بريداً صحيحاً", en: "Enter a valid email" })}</FieldError> : <FieldDescription>{tr({ ar: "بريد الجامعة الرسمي، لنتحقق منه.", en: "The university's official address, so we can check it." })}</FieldDescription>}
        </Field>
        <Field data-invalid={tried && contact.trim().length < 2}>
          <FieldLabel htmlFor="j-contact">{tr({ ar: "اسم المسؤول", en: "Contact person" })}</FieldLabel>
          <Input id="j-contact" value={contact} onChange={(e) => setContact(e.target.value)} autoComplete="name" className="h-11" />
        </Field>
      </div>
      {uni === "other" && (
        <Field>
          <FieldLabel htmlFor="j-role2">{tr({ ar: "الجهة", en: "Office" })}</FieldLabel>
          <SelectField id="j-role2" value={role} onValueChange={setRole} options={JOIN_ROLES.map((r) => ({ value: r.id, label: tr(r.label) }))} />
        </Field>
      )}
      <Field>
        <FieldLabel htmlFor="j-msg">{tr({ ar: "رسالة (اختياري)", en: "Message (optional)" })}</FieldLabel>
        <Textarea id="j-msg" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      </Field>
      <Button type="submit" className="h-12 w-full rounded-full text-base sm:w-fit sm:px-8">{tr({ ar: "إرسال الطلب", en: "Send the request" })}</Button>
    </form>
  )
}

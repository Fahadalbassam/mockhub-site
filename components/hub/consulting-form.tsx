"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SelectField } from "@/components/ui/select-field"
import { useT } from "@/components/providers/lang"
import { track } from "@/lib/track"
import type { Txt } from "@/lib/i18n"
import { checkForm, NEED } from "@/components/hub/form-check"

export function ConsultingForm() {
  const tr = useT()
  const [sent, setSent] = React.useState(false)
  const [service, setService] = React.useState("hiring")
  const [errors, setErrors] = React.useState<Record<string, Txt>>({})
  const clear = (k: string) => { if (errors[k]) setErrors((e) => { const next = { ...e }; delete next[k]; return next }) }
  if (sent) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-3xl bg-card p-7">
        <span className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-5" /></span>
        <p className="text-lg font-semibold">{tr({ ar: "وصل طلبك إلى فريق موك هب", en: "Your request reached MockHub's team" })}</p>
        <p className="text-muted-foreground">{tr({ ar: "سنتواصل معك خلال يومي عمل لتحديد موعد.", en: "We'll contact you within two working days to set a time." })}</p>
      </div>
    )
  }
  return (
    <form
      className="grid gap-4 rounded-3xl bg-card p-6 md:p-7"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        const found = checkForm(e.currentTarget, [{ name: "name", need: NEED.name }, { name: "email", kind: "email", need: NEED.email }])
        setErrors(found)
        if (Object.keys(found).length) return
        track("consulting_request", { service: new FormData(e.currentTarget).get("service") })
        setSent(true)
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="c-name">{tr({ ar: "الاسم", en: "Name" })}</FieldLabel>
          <Input id="c-name" name="name" required autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "c-name-error" : undefined} onChange={() => clear("name")} className="h-11" />
          {errors.name && <FieldError id="c-name-error">{tr(errors.name)}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="c-org">{tr({ ar: "الجهة", en: "Organisation" })}</FieldLabel>
          <Input id="c-org" name="org" autoComplete="organization" className="h-11" />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="c-email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel>
          <Input id="c-email" name="email" type="email" dir="ltr" inputMode="email" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "c-email-error" : undefined} onChange={() => clear("email")} className="h-11" />
          {errors.email && <FieldError id="c-email-error">{tr(errors.email)}</FieldError>}
        </Field>
        <Field>
          <FieldLabel htmlFor="c-service">{tr({ ar: "الخدمة", en: "Service" })}</FieldLabel>
          <SelectField
            id="c-service"
            name="service"
            value={service}
            onValueChange={setService}
            options={[
              { value: "hiring", label: tr({ ar: "خطة توظيف", en: "Hiring plan" }) },
              { value: "teams", label: tr({ ar: "بناء فرق العمل", en: "Team building" }) },
              { value: "fair", label: tr({ ar: "معرض توظيف", en: "Career fair" }) },
              { value: "coop", label: tr({ ar: "برنامج تدريب تعاوني", en: "Co-op programme" }) },
            ]}
          />
        </Field>
      </div>
      <Field>
        <FieldLabel htmlFor="c-msg">{tr({ ar: "ماذا تحتاج؟", en: "What do you need?" })}</FieldLabel>
        <Textarea id="c-msg" name="message" rows={3} />
      </Field>
      <Button type="submit" className="h-12 w-full rounded-full sm:w-fit sm:px-8">{tr({ ar: "أرسل الطلب", en: "Send request" })}</Button>
    </form>
  )
}

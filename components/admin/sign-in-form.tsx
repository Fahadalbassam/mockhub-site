"use client"

import { useActionState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useT } from "@/components/providers/lang"
import { codeStep, passwordStep, type FormState } from "@/lib/server/admin-actions"

const ERRORS = {
  wrong: { ar: "البريد أو كلمة المرور غير صحيحة.", en: "The email or password is wrong." },
  "not-configured": { ar: "لم تُضبط بيانات دخول الإدارة على الخادم بعد.", en: "Admin sign-in isn't configured on the server yet." },
  code: { ar: "الرمز غير صحيح. تأكد من وقت جهازك وحاول مرة أخرى.", en: "That code is wrong. Check your device clock and try again." },
  locked: { ar: "محاولات كثيرة غير صحيحة، فأوقفنا الدخول مؤقتاً لحماية الحساب. حاول مرة أخرى بعد 15 دقيقة.", en: "Too many wrong attempts, so sign-in is paused for a while to keep the account safe. Try again in 15 minutes." },
} as const

export function AdminSignInForm({ step }: { step: "password" | "code" }) {
  const tr = useT()
  const [state, action, pending] = useActionState<FormState, FormData>(step === "code" ? codeStep : passwordStep, undefined)
  const error = state?.error ? ERRORS[state.error as keyof typeof ERRORS] : null
  useEffect(() => {
    if (state?.next) window.location.assign(state.next)
  }, [state?.next])

  return (
    <form action={action} className="flex flex-col gap-5">
      {step === "password" ? (
        <>
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel>
            <Input id="email" name="email" type="email" dir="ltr" autoComplete="username" inputMode="email" required className="h-12 rounded-xl" />
          </Field>
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor="password">{tr({ ar: "كلمة المرور", en: "Password" })}</FieldLabel>
            <Input id="password" name="password" type="password" dir="ltr" autoComplete="current-password" required className="h-12 rounded-xl" />
          </Field>
        </>
      ) : (
        <Field data-invalid={!!error}>
          <FieldLabel htmlFor="code">{tr({ ar: "رمز تطبيق المصادقة", en: "Authenticator code" })}</FieldLabel>
          <Input id="code" name="code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus className="h-12 rounded-xl text-center text-xl tracking-[0.4em]" />
        </Field>
      )}
      {error && <FieldError>{tr(error)}</FieldError>}
      <Button type="submit" className="h-12 rounded-full" disabled={pending}>
        {pending ? <Spinner /> : step === "code" ? tr({ ar: "تحقق", en: "Verify" }) : tr({ ar: "متابعة", en: "Continue" })}
      </Button>
    </form>
  )
}

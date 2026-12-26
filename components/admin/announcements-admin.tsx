"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SelectField } from "@/components/ui/select-field"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { StateBadge } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import { sendAnnouncement, type AnnounceState } from "@/lib/server/admin-actions"
import {
  ANNOUNCE_PRODUCTS, ANNOUNCE_PRODUCT_LABELS, AUDIENCES, AUDIENCE_LABELS, reachOf, type AnnounceProduct, type Announcement, type Audience,
} from "@/lib/data/admin-announcements"
import { num, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const ERRORS: Record<string, Txt> = {
  arabic: { ar: "العنوان والنص بالعربية مطلوبان.", en: "The Arabic title and text are required." },
  audience: { ar: "اختر جمهوراً واحداً على الأقل.", en: "Choose at least one audience." },
  time: { ar: "اختر وقتاً قادماً خلال 90 يوماً.", en: "Choose a time in the next 90 days." },
  role: { ar: "الإرسال للمدير العام فقط.", en: "Only the super admin sends announcements." },
  invalid: { ar: "تعذّر الإرسال. راجع الحقول.", en: "Couldn't send. Check the fields." },
}

function when(lang: Lang, at: number) {
  return new Date(at).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Riyadh" })
}

const pill = "flex h-11 cursor-pointer items-center rounded-full border px-4 text-sm transition-colors hover:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50"

function Composer({ onSent }: { onSent: (a: Announcement) => void }) {
  const tr = useT()
  const lang = useLang()
  const [audience, setAudience] = React.useState<Audience[]>(["individual", "student"])
  const [product, setProduct] = React.useState<AnnounceProduct>("jobs")
  const [later, setLater] = React.useState(false)
  const [state, action, pending] = React.useActionState<AnnounceState, FormData>(async (prev, form) => {
    const res = await sendAnnouncement(prev, form)
    if (res?.item) {
      onSent(res.item)
      if (res.next) window.history.replaceState(null, "", res.next)
      toast(tr(res.item.scheduled ? { ar: "جُدول الإعلان", en: "Announcement scheduled" } : { ar: "أُرسل الإعلان", en: "Announcement sent" }))
    }
    return res
  }, {})
  const error = state?.error ? (ERRORS[state.error] ?? ERRORS.invalid) : null
  const reach = reachOf(audience, product)

  return (
    <form action={action} className="flex flex-col gap-5 rounded-3xl border bg-card p-5 md:p-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="title_ar">{tr({ ar: "العنوان بالعربية", en: "Title in Arabic" })}</FieldLabel>
          <Input id="title_ar" name="title_ar" dir="rtl" lang="ar" maxLength={80} required className="h-11 rounded-xl" />
        </Field>
        <Field>
          <FieldLabel htmlFor="title_en">{tr({ ar: "العنوان بالإنجليزية", en: "Title in English" })}</FieldLabel>
          <Input id="title_en" name="title_en" dir="ltr" lang="en" maxLength={80} className="h-11 rounded-xl" />
        </Field>
        <Field>
          <FieldLabel htmlFor="body_ar">{tr({ ar: "النص بالعربية", en: "Text in Arabic" })}</FieldLabel>
          <Textarea id="body_ar" name="body_ar" dir="rtl" lang="ar" maxLength={400} rows={3} required className="rounded-xl" />
        </Field>
        <Field>
          <FieldLabel htmlFor="body_en">{tr({ ar: "النص بالإنجليزية", en: "Text in English" })}</FieldLabel>
          <Textarea id="body_en" name="body_en" dir="ltr" lang="en" maxLength={400} rows={3} className="rounded-xl" />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">{tr({ ar: "الجمهور", en: "Audience" })}</legend>
        <div className="flex flex-wrap gap-2">
          {AUDIENCES.map((a) => (
            <label key={a} className={pill}>
              <input
                type="checkbox"
                name="audience"
                value={a}
                checked={audience.includes(a)}
                onChange={(e) => setAudience((l) => (e.target.checked ? [...l, a] : l.filter((x) => x !== a)))}
                className="sr-only"
              />
              {tr(AUDIENCE_LABELS[a])}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="product">{tr({ ar: "المنتج", en: "Product" })}</FieldLabel>
          <SelectField id="product" name="product" value={product} onValueChange={(v) => setProduct(v as AnnounceProduct)} options={ANNOUNCE_PRODUCTS.map((p) => ({ value: p, label: tr(ANNOUNCE_PRODUCT_LABELS[p]) }))} className="w-auto" />
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{tr({ ar: "موعد الإرسال", en: "When" })}</legend>
          <div className="flex flex-wrap items-center gap-2">
            <label className={pill}><input type="radio" name="when" value="now" checked={!later} onChange={() => setLater(false)} className="sr-only" />{tr({ ar: "الآن", en: "Now" })}</label>
            <label className={pill}><input type="radio" name="when" value="later" checked={later} onChange={() => setLater(true)} className="sr-only" />{tr({ ar: "لاحقاً", en: "Later" })}</label>
            {later && <Input type="datetime-local" name="at" required aria-label={tr({ ar: "الوقت بتوقيت الرياض", en: "Time, Riyadh" })} dir="ltr" className="h-11 w-auto rounded-xl" />}
          </div>
        </fieldset>
      </div>

      {error && <FieldError>{tr(error)}</FieldError>}
      <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-muted-foreground">
          {audience.length
            ? lang === "ar" ? `يصل إلى نحو ${num(lang, reach)} حساباً في إشعاراتهم.` : `Reaches about ${num(lang, reach)} accounts in their notifications.`
            : tr({ ar: "اختر من يصله الإعلان.", en: "Choose who it reaches." })}
        </p>
        <Button type="submit" className="h-11 rounded-full px-6" disabled={pending || audience.length === 0}>
          {pending ? <Spinner /> : later ? tr({ ar: "جدولة", en: "Schedule" }) : tr({ ar: "إرسال", en: "Send" })}
        </Button>
      </div>
    </form>
  )
}

export function AnnouncementsAdmin({ initial, canSend }: { initial: Announcement[]; canSend: boolean }) {
  const tr = useT()
  const lang = useLang()
  const [list, setList] = React.useState(initial)
  const [formKey, setFormKey] = React.useState(0)
  return (
    <div className="flex flex-col gap-8">
      {canSend ? (
        <section aria-labelledby="compose-h" className="flex flex-col gap-3">
          <h2 id="compose-h" className="text-lg font-semibold">{tr({ ar: "إعلان جديد", en: "New announcement" })}</h2>
          <Composer key={formKey} onSent={(a) => { setList((l) => [a, ...l]); setFormKey((k) => k + 1) }} />
        </section>
      ) : (
        <p className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">{tr({ ar: "للاطلاع فقط. يرسل الإعلانات المدير العام.", en: "Read only. The super admin sends announcements." })}</p>
      )}

      <section aria-labelledby="sent-h" className="flex flex-col gap-3">
        <h2 id="sent-h" className="text-lg font-semibold">{tr({ ar: "المرسلة والمجدولة", en: "Sent and scheduled" })} <span className="font-normal text-muted-foreground">{num(lang, list.length)}</span></h2>
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {list.map((a) => (
            <li key={a.id} className="flex flex-col gap-1.5 px-5 py-4">
              <span className="flex flex-wrap items-center gap-2 font-medium">
                {tr(a.title)}
                <StateBadge tone={a.scheduled ? "sand" : "neutral"}>{tr(a.scheduled ? { ar: "مجدول", en: "Scheduled" } : { ar: "أُرسل", en: "Sent" })}</StateBadge>
              </span>
              <span className="line-clamp-2 text-sm text-muted-foreground">{tr(a.body)}</span>
              <span className={cn("flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground")}>
                <span>{a.audience.map((x) => tr(AUDIENCE_LABELS[x])).join(lang === "ar" ? "، " : ", ")}</span>
                <span>{tr(ANNOUNCE_PRODUCT_LABELS[a.product])}</span>
                <span className="tabular">{when(lang, a.at)}</span>
                <span className="tabular">{a.scheduled ? (lang === "ar" ? `يصل إلى نحو ${num(lang, a.reach)}` : `Will reach about ${num(lang, a.reach)}`) : (lang === "ar" ? `وصل إلى ${num(lang, a.reach)} حساباً` : `Reached ${num(lang, a.reach)} accounts`)}</span>
                <span dir="ltr">{a.by}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

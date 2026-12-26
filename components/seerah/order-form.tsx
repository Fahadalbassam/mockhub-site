"use client"

import * as React from "react"
import Link from "next/link"
import { Check, Minus, Plus, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SelectField } from "@/components/ui/select-field"
import { CardPreview } from "@/components/seerah/card-preview"
import { MockHubStand } from "@/components/seerah/mockhub-stand"
import { useKept } from "@/components/jobs-public/use-kept"
import { useLang, useT } from "@/components/providers/lang"
import { type CardState } from "@/lib/data/seerah"
import { CITIES, type CityId } from "@/lib/data"
import { num, type Txt } from "@/lib/i18n"
import { track } from "@/lib/track"
import { useStepReveal } from "@/lib/use-step-reveal"
import { cn } from "@/lib/utils"

type Item = "card" | "stand"

const ITEMS: Record<Item, { title: Txt; line: Txt; max: number; box: Txt[]; delivery: Txt }> = {
  card: {
    title: { ar: "بطاقة سيرة", en: "Seerah card" },
    line: { ar: "بطاقة NFC و QR باسمك، تفتح ملفك بلمسة", en: "An NFC and QR card with your name that opens your profile with a tap" },
    max: 20,
    box: [
      { ar: "البطاقة مطبوعة بالاسم الذي تكتبه", en: "The card, printed with the name you type" },
      { ar: "رمز تفعيل على ظهرها يربطها بحسابك", en: "An activation code on the back that links it to your account" },
      { ar: "تختار ما تعرضه اللمسة وتوقفها متى شئت", en: "You choose what a tap shows and can switch it off any time" },
    ],
    delivery: { ar: "خلال 3–5 أيام عمل", en: "in 3–5 working days" },
  },
  stand: {
    title: { ar: "ستاند موك هب", en: "MockHub Stand" },
    line: { ar: "للشركات والجامعات في المعارض والمداخل", en: "For companies and universities at fairs and entrances" },
    max: 10,
    box: [
      { ar: "الستاند بقارئ NFC وشاشة الملف", en: "The stand, with its NFC reader and profile screen" },
      { ar: "ضبطه على مكانك قبل أول يوم", en: "Set up for your place before the first day" },
      { ar: "الملفات المجمعة في صفحتك على وظائف موك هب", en: "Collected profiles on your MockHub Jobs page" },
    ],
    delivery: { ar: "قبل موعدك بيومي عمل", en: "two working days before your date" },
  },
}

/** Order request: choose, see the card or stand and what comes with it, then send. MockHub confirms by email. */
export function OrderForm({ initial = "card" }: { initial?: Item }) {
  const tr = useT()
  const lang = useLang()
  const [item, setItem] = React.useState<Item>(initial)
  const [qty, setQty] = React.useState(1)
  const [city, setCity] = React.useState<CityId>("khobar")
  const [name, setName] = React.useState("")
  const [done, setDone] = React.useState(false)
  const card = useKept<CardState | null>("seerahCard", null)
  const ref = useStepReveal(done)
  const person = !!card.account && card.account.role !== "company" && card.account.role !== "university"
  // A signed-in person's name goes on the card until they type another.
  const shownName = name.trim() || (person ? card.account!.name : "") || tr({ ar: "اسمك هنا", en: "Your name" })
  const it = ITEMS[item]

  const summary = (
    <dl className="flex flex-col gap-2.5 text-sm">
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-muted-foreground">{tr(it.title)}</dt>
        <dd className="tabular">× {num(lang, qty)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-muted-foreground">{tr({ ar: "التوصيل إلى", en: "Delivery to" })}</dt>
        <dd>{tr(CITIES[city])}</dd>
      </div>
    </dl>
  )

  if (done)
    return (
      <div ref={ref} role="status" className="mx-auto flex max-w-2xl flex-col items-start gap-5 rounded-3xl border bg-card p-7 md:p-9">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-6" /></span>
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold">{tr({ ar: "وصل طلبك", en: "We have your order" })}</h2>
          <p className="leading-relaxed text-muted-foreground">{tr({ ar: "سنؤكد الطلب وتفاصيله على بريدك. يصل الطلب إلى ", en: "We'll confirm the order and its details by email. It reaches " })}{tr(CITIES[city])} {tr(it.delivery)}.</p>
        </div>
        <div className="w-full rounded-2xl bg-muted p-4">{summary}</div>
        {item === "card" && person && <Button render={<Link href="/my-card" />} className="h-11 rounded-full px-6">{tr({ ar: "تابع بطاقتك وفعّلها", en: "Follow and activate your card" })}</Button>}
      </div>
    )

  return (
    <form
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10"
      onSubmit={(e) => {
        e.preventDefault()
        track(item === "card" ? "card_order" : "stand_order", { qty, city })
        if (item === "card" && person && !card.value) card.set({ status: "ordered", show: "profile", orderedAt: Date.now(), printName: name.trim() || card.account!.name, city })
        setDone(true)
      }}
    >
      <div className="flex flex-col gap-8 rounded-3xl border bg-card p-6 md:p-8">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-lg font-semibold">{tr({ ar: "1. ماذا تطلب؟", en: "1. What would you like?" })}</legend>
          <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(ITEMS) as Item[]).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={item === k}
                onClick={() => { setItem(k); setQty(1) }}
                className={cn("flex flex-col gap-1 rounded-2xl border p-4 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", item === k ? "border-foreground bg-secondary-soft" : "hover:border-foreground/40 hover:bg-muted")}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{tr(ITEMS[k].title)}</span>
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground">{tr(ITEMS[k].line)}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-lg font-semibold">{tr({ ar: "2. التفاصيل", en: "2. Details" })}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="o-name">{item === "card" ? tr({ ar: "الاسم المطبوع على البطاقة", en: "Name printed on the card" }) : tr({ ar: "اسم الجهة", en: "Organisation" })}</FieldLabel>
              <Input id="o-name" required autoComplete={item === "card" ? "name" : "organization"} value={name} onChange={(e) => setName(e.target.value)} maxLength={32} className="h-11" />
              {item === "card" && <FieldDescription>{tr({ ar: "كما تحب أن يُقرأ في المعرض، حتى 32 حرفاً.", en: "As you'd like it read at a fair, up to 32 characters." })}</FieldDescription>}
            </Field>
            <Field><FieldLabel htmlFor="o-email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel><Input id="o-email" type="email" required dir="ltr" inputMode="email" autoComplete="email" defaultValue={card.account?.email} className="h-11" /></Field>
            <Field><FieldLabel htmlFor="o-phone">{tr({ ar: "الجوال", en: "Mobile" })}</FieldLabel><Input id="o-phone" type="tel" dir="ltr" inputMode="tel" autoComplete="tel" placeholder="+966" className="h-11" /></Field>
            <Field>
              <FieldLabel htmlFor="o-city">{tr({ ar: "مدينة التوصيل", en: "Delivery city" })}</FieldLabel>
              <SelectField id="o-city" value={city} onValueChange={(v) => setCity(v as CityId)} options={(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))} />
            </Field>
            <div className="flex flex-col gap-2">
              <span id="o-qty" className="text-sm font-medium">{tr({ ar: "الكمية", en: "Quantity" })}</span>
              <div role="group" aria-labelledby="o-qty" className="flex h-11 w-fit items-center gap-1 rounded-full border bg-background p-0.5">
                <Button type="button" variant="ghost" size="icon" className="size-10 rounded-full" disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))} aria-label={tr({ ar: "أقل", en: "Fewer" })}><Minus /></Button>
                <output aria-live="polite" className="w-10 text-center text-lg font-semibold tabular">{num(lang, qty)}</output>
                <Button type="button" variant="ghost" size="icon" className="size-10 rounded-full" disabled={qty >= it.max} onClick={() => setQty(Math.min(it.max, qty + 1))} aria-label={tr({ ar: "أكثر", en: "More" })}><Plus /></Button>
              </div>
            </div>
          </div>
        </fieldset>
      </div>

      <aside className="flex flex-col gap-5 rounded-3xl bg-paper-muted p-6 md:p-8 lg:sticky lg:top-24" aria-label={tr({ ar: "ملخص الطلب", en: "Order summary" })}>
        <div className="flex min-h-56 items-center justify-center py-2">
          {item === "card" ? <CardPreview name={shownName} className="max-w-[20rem]" /> : <MockHubStand className="mx-auto max-h-64 w-auto max-w-full" />}
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">{tr({ ar: "يشمل الطلب", en: "What's included" })}</span>
          <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
            {it.box.map((b) => <li key={b.en} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{tr(b)}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl bg-card p-4">{summary}</div>
        <p className="flex items-start gap-2 text-sm text-muted-foreground"><Truck className="mt-0.5 size-4 shrink-0" aria-hidden />{tr({ ar: "يصل ", en: "Arrives " })}{tr(it.delivery)}{tr({ ar: ". نؤكد الطلب وتفاصيله على بريدك.", en: ". We confirm the order and its details by email." })}</p>
        <Button type="submit" className="h-12 w-full rounded-full">{tr({ ar: "أرسل الطلب", en: "Send order" })}</Button>
      </aside>
    </form>
  )
}

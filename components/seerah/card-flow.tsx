"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Check, Nfc, Package, Smartphone, Presentation } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { StateBadge } from "@/components/portal/state-badge"
import { CardPreview } from "@/components/seerah/card-preview"
import { WalletPass } from "@/components/ecosystem/wallet-pass"
import { useKept } from "@/components/jobs-public/use-kept"
import { useLang, useT } from "@/components/providers/lang"
import type { Account } from "@/lib/account"
import { CITIES, type CityId } from "@/lib/data"
import { CARD_SHOWS, CARD_TAPS, type CardShow, type CardState } from "@/lib/data/seerah"
import { num, type Lang } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

const STEPS = [
  { id: "order", label: { ar: "الطلب", en: "Order" } },
  { id: "delivery", label: { ar: "التوصيل", en: "Delivery" } },
  { id: "activate", label: { ar: "التفعيل", en: "Activation" } },
  { id: "active", label: { ar: "جاهزة", en: "Ready" } },
]

function timeLabel(lang: Lang, at: number) {
  const mins = Math.round((Date.now() - at) / 60000)
  if (mins < 1) return lang === "ar" ? "الآن" : "Just now"
  if (mins < 60) return lang === "ar" ? `قبل ${mins} دقيقة` : `${mins} min ago`
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
  return fmt.format(new Date(at))
}

/** A person's card: order → delivery → activate → choose what a tap shows, and see every tap. */
export function CardFlow({ account }: { account: Account }) {
  const tr = useT()
  const lang = useLang()
  const { value: card, set } = useKept<CardState | null>("seerahCard", null)
  const [code, setCode] = React.useState("")
  const [printName, setPrintName] = React.useState(account.name)
  const [city, setCity] = React.useState<CityId>("khobar")

  const at = !card ? 0 : card.status === "ordered" ? 1 : 3

  const order = (e: React.FormEvent) => {
    e.preventDefault()
    track("card_order", { qty: 1, city, from: "my-card" })
    set({ status: "ordered", show: "profile", orderedAt: Date.now(), printName: printName.trim() || account.name, city })
    toast(tr({ ar: "وصل طلب بطاقتك. سنرسل رابط الدفع إلى بريدك.", en: "Your card order is in. We'll email you a payment link." }))
  }

  const activate = (e: React.FormEvent) => {
    e.preventDefault()
    set((c) => ({ ...(c ?? { show: "profile" as CardShow }), status: "active", activatedAt: Date.now() }))
    setCode("")
    toast(tr({ ar: "فُعّلت بطاقتك. جرّب لمسها بهاتفك.", en: "Your card is active. Try tapping it with your phone." }))
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-4 gap-2" aria-label={tr({ ar: "مراحل البطاقة", en: "Card steps" })}>
        {STEPS.map((s, i) => (
          <li key={s.id} className="flex flex-col gap-2" aria-current={i === at ? "step" : undefined}>
            <span className={cn("h-1.5 rounded-full", i <= at ? "bg-foreground" : "bg-muted")} />
            <span className={cn("flex items-center gap-1 text-sm", i < at ? "font-medium" : i === at ? "font-semibold" : "text-muted-foreground")}>
              {i < at && <Check className="size-3.5 text-success" />}{tr(s.label)}
            </span>
          </li>
        ))}
      </ol>

      {!card && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="flex items-center justify-center rounded-3xl bg-paper-muted p-8"><CardPreview name={printName || account.name} /></div>
          <form onSubmit={order} className="flex flex-col gap-5 rounded-3xl border bg-card p-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold">{tr({ ar: "ليس لديك بطاقة بعد", en: "You don't have a card yet" })}</h2>
              <p className="text-muted-foreground">{tr({ ar: "بطاقة سيرة تفتح ملفك بلمسة على أي هاتف أو ستاند موك هب. تصلك خلال 3–5 أيام عمل.", en: "A Seerah card opens your profile with one tap on any phone or MockHub Stand. It reaches you in 3–5 working days." })}</p>
            </div>
            <Field>
              <FieldLabel htmlFor="c-name">{tr({ ar: "الاسم المطبوع على البطاقة", en: "Name printed on the card" })}</FieldLabel>
              <Input id="c-name" value={printName} onChange={(e) => setPrintName(e.target.value)} required autoComplete="name" className="h-11" />
            </Field>
            <Field>
              <FieldLabel htmlFor="c-city">{tr({ ar: "مدينة التوصيل", en: "Delivery city" })}</FieldLabel>
              <SelectField id="c-city" value={city} onValueChange={(v) => setCity(v as CityId)} options={(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: tr(CITIES[c]) }))} />
            </Field>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <span className="text-sm text-muted-foreground">{tr({ ar: "نؤكد الطلب وتفاصيله على بريدك.", en: "We confirm the order and its details by email." })}</span>
              <Button type="submit" className="h-11 rounded-full px-6"><Package className="size-4" />{tr({ ar: "اطلب بطاقتك", en: "Order your card" })}</Button>
            </div>
            <button type="button" onClick={() => set({ status: "ordered", show: "profile", orderedAt: Date.now(), printName: account.name })} className="min-h-11 w-fit text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              {tr({ ar: "لديك بطاقة من معرض أو جامعة؟ فعّلها", en: "Got a card at a fair or university? Activate it" })}
            </button>
          </form>
        </div>
      )}

      {card?.status === "ordered" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <section className="flex flex-col gap-3 rounded-3xl border bg-card p-6">
            <span className="flex items-center gap-2 font-semibold"><Package className="size-5" />{tr({ ar: "بطاقتك في الطريق", en: "Your card is on its way" })}</span>
            <p className="text-muted-foreground">
              {card.city
                ? tr({ ar: `تصل إلى ${CITIES[card.city as CityId]?.ar ?? ""} خلال 3–5 أيام عمل، باسم «${card.printName ?? account.name}».`, en: `It reaches ${CITIES[card.city as CityId]?.en ?? ""} in 3–5 working days, printed with "${card.printName ?? account.name}".` })
                : tr({ ar: "فعّل البطاقة التي استلمتها لتربطها بحسابك.", en: "Activate the card you received to link it to your account." })}
            </p>
            {card.orderedAt && <span className="text-sm text-muted-foreground">{tr({ ar: "طُلبت", en: "Ordered" })} · {timeLabel(lang, card.orderedAt)}</span>}
          </section>
          <form onSubmit={activate} className="flex flex-col gap-4 rounded-3xl border bg-card p-6">
            <h2 className="text-xl font-semibold">{tr({ ar: "وصلت البطاقة؟ فعّلها", en: "Card arrived? Activate it" })}</h2>
            <Field>
              <FieldLabel htmlFor="c-code">{tr({ ar: "رمز التفعيل", en: "Activation code" })}</FieldLabel>
              <Input id="c-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))} required minLength={6} maxLength={6} dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} className="h-12 text-center text-lg tracking-[0.3em] tabular" />
              <FieldDescription>{tr({ ar: "ستة أحرف وأرقام مطبوعة على ظهر البطاقة تحت رمز QR.", en: "Six letters and numbers printed on the back of the card, under the QR code." })}</FieldDescription>
            </Field>
            <Button type="submit" disabled={code.length !== 6} className="h-11 w-fit rounded-full px-6"><Nfc className="size-4" />{tr({ ar: "فعّل البطاقة", en: "Activate card" })}</Button>
          </form>
        </div>
      )}

      {card && card.status !== "ordered" && <ActiveCard card={card} set={set} account={account} />}
    </div>
  )
}

function ActiveCard({ card, set, account }: { card: CardState; set: (next: CardState | ((p: CardState | null) => CardState | null)) => void; account: Account }) {
  const tr = useT()
  const lang = useLang()
  const on = card.status === "active"
  const [now, setNow] = React.useState(() => Date.now())
  // Taps arrive over time after activation; refresh the history every 30 seconds.
  React.useEffect(() => {
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(id)
  }, [card.ownTaps, card.status])
  const since = card.activatedAt ?? now
  const elapsed = (now - since) / 60000
  const taps = [
    ...(card.ownTaps ?? []).map((at) => ({ key: `own-${at}`, at, who: { ar: "هاتفك", en: "Your phone" }, where: { ar: "أنت", en: "You" }, via: "phone" as const })),
    ...CARD_TAPS.filter((t) => t.after <= elapsed).map((t) => ({ key: `t-${t.after}`, at: since + t.after * 60000, who: t.who, where: t.where, via: t.via })),
  ].sort((a, b) => b.at - a.at)
  const current = CARD_SHOWS.find((s) => s.id === card.show) ?? CARD_SHOWS[0]
  const others = taps.filter((t) => !t.key.startsWith("own-"))
  const fromStands = others.filter((t) => t.via === "stand").length
  const week = others.filter((t) => now - t.at < 7 * 864e5).length
  const figures = [
    { n: others.length, label: { ar: "لمسات على بطاقتك", en: others.length === 1 ? "tap on your card" : "taps on your card" }, line: { ar: "من غيرك، منذ التفعيل", en: "by others, since activation" } },
    { n: fromStands, label: { ar: "من ستاندات موك هب", en: "from MockHub Stands" }, line: { ar: "جهات رأت ملفك في معرض أو مدخل", en: "organisations that saw your profile at a fair or entrance" } },
    { n: week, label: { ar: "هذا الأسبوع", en: "this week" }, line: { ar: "آخر سبعة أيام", en: "the last seven days" } },
  ]

  return (
    <div className="flex flex-col gap-6">
    <section className="grid items-center gap-6 rounded-3xl bg-paper-muted p-6 md:grid-cols-[minmax(0,18rem)_1fr] md:p-8" aria-label={tr({ ar: "بطاقتك في لمحة", en: "Your card at a glance" })}>
      <CardPreview name={card.printName ?? account.name} line={on ? tr(current.label) : tr({ ar: "موقوفة", en: "Switched off" })} className={cn("max-w-[18rem]", !on && "opacity-60")} />
      <dl className="grid gap-4 sm:grid-cols-3">
        {figures.map((f) => (
          <div key={f.label.en} className="flex flex-col gap-1 rounded-2xl bg-card p-4">
            <dd className="order-first text-3xl font-semibold tabular">{num(lang, f.n)}</dd>
            <dt className="font-medium">{tr(f.label)}</dt>
            <span className="text-sm leading-relaxed text-muted-foreground">{tr(f.line)}</span>
          </div>
        ))}
      </dl>
    </section>
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="flex flex-col gap-4 rounded-3xl border bg-card p-6">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 font-semibold"><Nfc className="size-5" /> {tr({ ar: "بطاقتي", en: "My card" })}</span>
          <StateBadge tone={on ? "success" : "outline"}>{on ? tr({ ar: "مفعّلة", en: "Active" }) : tr({ ar: "موقوفة", en: "Switched off" })}</StateBadge>
        </div>
        <fieldset className="flex flex-col gap-2" disabled={!on}>
          <legend className="mb-2 text-sm text-muted-foreground">{tr({ ar: "ماذا تعرض اللمسة؟", en: "What does a tap show?" })}</legend>
          {CARD_SHOWS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={card.show === s.id}
              onClick={() => { if (card.show === s.id) return; set((c) => (c ? { ...c, show: s.id } : c)); toast(tr({ ar: `صارت اللمسة تعرض: ${s.label.ar}`, en: `A tap now shows: ${s.label.en}` })) }}
              className={cn("flex min-h-14 flex-col justify-center rounded-2xl border px-4 py-2 text-start disabled:opacity-60", card.show === s.id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}
            >
              <span className="font-medium">{tr(s.label)}</span>
              <span className="text-sm text-muted-foreground">{tr(s.line)}</span>
            </button>
          ))}
        </fieldset>
        <label className="flex min-h-12 items-center justify-between gap-4 rounded-2xl bg-muted px-4">
          <span>{tr({ ar: "البطاقة مفعّلة", en: "Card is active" })}</span>
          <Switch checked={on} onCheckedChange={(v) => { set((c) => (c ? { ...c, status: v ? "active" : "off" } : c)); toast(v ? tr({ ar: "فُعّلت البطاقة", en: "Card switched on" }) : tr({ ar: "أُوقفت البطاقة. لن تفتح اللمسة شيئاً.", en: "Card switched off. A tap opens nothing." })) }} />
        </label>
        {on && (
          <p className="text-sm text-muted-foreground">
            {tr({ ar: "اللمسة الآن تفتح: ", en: "A tap now opens: " })}
            {card.show === "profile" ? <a className="underline underline-offset-4" href={siteUrl("jobs", "/me/profile")}>{tr(current.label)}</a> : tr(current.label)}
          </p>
        )}
      </section>
      <section className="flex flex-col gap-3 rounded-3xl border bg-card p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-semibold">{tr({ ar: "سجل اللمسات", en: "Tap history" })}</span>
          <Button variant="outline" disabled={!on} className="h-10 rounded-full px-4" onClick={() => { set((c) => (c ? { ...c, ownTaps: [Date.now(), ...(c.ownTaps ?? [])].slice(0, 20) } : c)); toast(tr({ ar: "قرأ هاتفك البطاقة", en: "Your phone read the card" })) }}>
            <Smartphone className="size-4" />{tr({ ar: "المسها بهاتفك", en: "Tap with your phone" })}
          </Button>
        </div>
        {taps.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-6 text-center text-muted-foreground">{tr({ ar: "لا لمسات بعد. كل لمسة من هاتف أو ستاند تظهر هنا بوقتها ومكانها.", en: "No taps yet. Every tap from a phone or a stand shows here with its time and place." })}</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {taps.map((t) => (
              <li key={t.key} className="flex items-center gap-3 py-3 text-sm">
                {t.via === "stand" ? <Presentation className="size-4 shrink-0 text-muted-foreground" /> : <Smartphone className="size-4 shrink-0 text-muted-foreground" />}
                <span className="flex min-w-0 flex-1 flex-col"><span className="font-medium">{tr(t.who)}</span><span className="text-muted-foreground">{tr(t.where)}</span></span>
                <span className="shrink-0 text-muted-foreground">{timeLabel(lang, t.at)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-auto text-xs text-muted-foreground">{tr({ ar: `بطاقة باسم ${card.printName ?? account.name}`, en: `Card for ${card.printName ?? account.name}` })}</p>
      </section>
    </div>
    {/* The same card as a pass in the phone's wallet */}
    <section className="grid items-center gap-6 rounded-3xl border bg-card p-6 md:grid-cols-[minmax(0,17rem)_1fr] md:p-8" aria-labelledby="wallet-title">
      <WalletPass
        name={card.printName ?? account.name}
        fields={[]}
        opens={on ? current.label : { ar: "لا شيء، البطاقة موقوفة", en: "Nothing, the card is off" }}
        qrUrl={siteUrl("jobs", "/me/profile")}
        handle={account.email.split("@")[0]}
        className={cn("w-full max-w-[17rem] justify-self-center", !on && "opacity-60")}
      />
      <div className="flex flex-col items-start gap-3">
        <h2 id="wallet-title" className="text-xl font-semibold">{tr({ ar: "بطاقتك في محفظة هاتفك", en: "Your card in your phone's wallet" })}</h2>
        <p className="leading-relaxed text-muted-foreground">{tr({ ar: "نسخة من بطاقتك المطبوعة، بالرابط نفسه. المس بها ستاند موك هب أو اعرض رمزها ليُمسح. إذا غيّرت ما تفتحه البطاقة تتغير النسخة وحدها.", en: "A copy of your printed card, with the same link. Tap it on a MockHub Stand or show its code to be scanned. Change what the card opens and the copy changes by itself." })}</p>
        {card.inWallet ? (
          <span className="flex min-h-11 items-center gap-2 text-sm font-medium"><Check className="size-4 text-success" />{tr({ ar: "في محفظة هاتفك", en: "In your phone's wallet" })} · {timeLabel(lang, card.inWallet)}</span>
        ) : (
          <Button className="h-11 rounded-full px-6" disabled={!on} onClick={() => { set((c) => (c ? { ...c, inWallet: Date.now() } : c)); toast(tr({ ar: "أُضيفت بطاقتك إلى محفظة الهاتف", en: "Your card was added to your phone's wallet" })) }}>
            <Smartphone className="size-4" />{tr({ ar: "أضِف إلى المحفظة", en: "Add to wallet" })}
          </Button>
        )}
      </div>
    </section>
    </div>
  )
}

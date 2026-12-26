"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { CalendarDays, MapPin, Plus, Presentation } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { StateBadge } from "@/components/portal/state-badge"
import { Panel } from "@/components/me/panel"
import { useKept } from "@/components/jobs-public/use-kept"
import { useLang, useT } from "@/components/providers/lang"
import type { Account } from "@/lib/account"
import { PLACEMENT_KINDS, STAND_PRICE, collectedFor, dayLabel, rangeLabel, seededStands, type Placement, type PlacementKind, type Stand } from "@/lib/data/seerah"
import { num, sar } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

function isoIn(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/** The stands an organisation has: the ones MockHub delivered, plus any ordered here. */
export function useStands(account: Account | null | undefined) {
  const role = account?.role === "university" ? "university" : "company"
  const { value, set } = useKept<Stand[] | null>("seerahStands", null)
  const stands = value ?? seededStands(role)
  const save = (next: Stand[]) => set(next)
  return { stands, save }
}

export function MyStands({ account }: { account: Account }) {
  const tr = useT()
  const lang = useLang()
  const { stands, save } = useStands(account)
  const [editing, setEditing] = React.useState<string | "new" | null>(null)
  const current = editing && editing !== "new" ? stands.find((s) => s.id === editing) : undefined

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{tr({ ar: "ستانداتي", en: "My stands" })}</h2>
          <p className="text-muted-foreground">{account.role === "company"
            ? tr({ ar: "كل ملف يجمعه الستاند يصل إلى متقدميك بعلامة «قابلناه في المعرض».", en: "Every profile a stand collects reaches your applicants marked \"met at the fair\"." })
            : tr({ ar: "كل ملف يجمعه الستاند يظهر في قائمة طلابك ويغذي مؤشرات التوظيف.", en: "Every profile a stand collects shows in your students and feeds employment figures." })}</p>
        </div>
        <Button className="h-11 rounded-full px-5" onClick={() => setEditing("new")}><Plus className="size-4" />{tr({ ar: "اطلب ستاند", en: "Order a stand" })}</Button>
      </div>

      <ul className="flex flex-col gap-4">
        {stands.map((s) => {
          const collected = collectedFor(s.id)
          const byDay = new Map<string, number>()
          for (const c of collected) byDay.set(c.day, (byDay.get(c.day) ?? 0) + 1)
          const max = Math.max(1, ...byDay.values())
          const kind = PLACEMENT_KINDS.find((k) => k.id === s.placement.kind)!
          return (
            <li key={s.id} className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6">
              <div className="flex flex-wrap items-start gap-3">
                <Presentation className="mt-0.5 size-5 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold">{tr(s.name)}</span>
                  <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="size-3.5" />{tr(kind.label)} · {tr(s.placement.place)}</span>
                    <span className="flex items-center gap-1"><CalendarDays className="size-3.5" />{rangeLabel(lang, s.placement)}</span>
                  </span>
                </div>
                <StateBadge tone={s.status === "placed" ? "sand" : "outline"}>{s.status === "placed" ? tr({ ar: "في مكانه", en: "Placed" }) : tr({ ar: "قيد التجهيز", en: "Being prepared" })}</StateBadge>
              </div>

              {collected.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <span className="text-sm text-muted-foreground">{lang === "ar" ? `${num(lang, collected.length)} ملفاً جمعها الستاند` : `${collected.length} profiles collected`}</span>
                  <ul className="flex flex-col gap-1.5" aria-label={tr({ ar: "الملفات في كل يوم", en: "Profiles per day" })}>
                    {[...byDay.entries()].map(([day, n]) => (
                      <li key={day} className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-3 text-sm">
                        <span className="text-muted-foreground">{dayLabel(lang, day)}</span>
                        <span className="h-2 rounded-full bg-muted"><span className="block h-2 rounded-full bg-foreground" style={{ width: `${(n / max) * 100}%` }} /></span>
                        <span className="text-end font-medium tabular">{num(lang, n)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                  {s.status === "ordered"
                    ? tr({ ar: "يصل الستاند قبل أول يوم بيومي عمل، ونضبطه على مكانك. تظهر الملفات هنا من أول لمسة.", en: "The stand arrives two working days before the first day, set up for your place. Profiles show here from the first tap." })
                    : tr({ ar: "لم يجمع هذا الستاند ملفات بعد.", en: "This stand hasn't collected any profiles yet." })}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <Button render={<Link href={`/my-card/collected?stand=${s.id}`} />} variant={collected.length ? "default" : "outline"} className="h-10 rounded-full px-4">{tr({ ar: "الملفات المجمعة", en: "Collected profiles" })}</Button>
                <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => setEditing(s.id)}>{tr({ ar: "غيّر المكان", en: "Change placement" })}</Button>
              </div>
            </li>
          )
        })}
      </ul>

      <PlacementPanel
        key={editing ?? "closed"}
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        stand={current}
        onSave={(name, placement) => {
          if (current) {
            save(stands.map((s) => (s.id === current.id ? { ...s, placement } : s)))
            toast(tr({ ar: "حُفظ مكان الستاند", en: "Stand placement saved" }))
          } else {
            const id = `st-${Date.now().toString(36)}`
            save([...stands, { id, name, status: "ordered", placement, orderedAt: Date.now() }])
            track("stand_order", { qty: 1, kind: placement.kind, from: placement.from })
            toast(tr({ ar: "وصل طلب الستاند. سنرسل رابط الدفع إلى بريدك.", en: "Stand order received. We'll email you a payment link." }))
          }
          setEditing(null)
        }}
      />

      {account.role === "company" && (
        <a href={siteUrl("jobs", "/company/applicants?stage=new")} className="min-h-11 w-fit text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          {tr({ ar: "افتح المتقدمين على وظائف موك هب", en: "Open applicants on MockHub Jobs" })}
        </a>
      )}
    </div>
  )
}

function PlacementPanel({ open, onOpenChange, stand, onSave }: { open: boolean; onOpenChange: (o: boolean) => void; stand?: Stand; onSave: (name: string, p: Placement) => void }) {
  const tr = useT()
  const lang = useLang()
  const [kind, setKind] = React.useState<PlacementKind>(stand?.placement.kind ?? "fair")
  const [name, setName] = React.useState("")
  const [place, setPlace] = React.useState(stand ? tr(stand.placement.place) : "")
  const [from, setFrom] = React.useState(stand?.placement.from ?? isoIn(10))
  const [to, setTo] = React.useState(stand?.placement.to ?? isoIn(11))
  const k = PLACEMENT_KINDS.find((x) => x.id === kind)!
  const valid = place.trim().length > 2 && !!from && !!to && to >= from
  const formId = "stand-placement"

  return (
    <Panel
      open={open}
      onOpenChange={onOpenChange}
      title={stand ? tr({ ar: "غيّر مكان الستاند", en: "Change the stand's placement" }) : tr({ ar: "اطلب ستاند", en: "Order a stand" })}
      description={stand ? tr(stand.name) : `${tr({ ar: "ستاند موك هب", en: "MockHub Stand" })} · ${sar(lang, STAND_PRICE)}`}
      footer={<Button type="submit" form={formId} disabled={!valid} className="h-12 rounded-full">{stand ? tr({ ar: "احفظ المكان", en: "Save placement" }) : tr({ ar: "أرسل الطلب", en: "Send order" })}</Button>}
    >
      <form
        id={formId}
        className="flex flex-col gap-5 pb-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          onSave(name.trim() || `${tr({ ar: "ستاند", en: "Stand" })} · ${place.trim()}`, { kind, place: place.trim(), from, to })
        }}
      >
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{tr({ ar: "أين يوضع الستاند؟", en: "Where will the stand be?" })}</legend>
          {PLACEMENT_KINDS.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={kind === p.id} onClick={() => setKind(p.id)} className={cn("flex min-h-14 flex-col justify-center rounded-2xl border px-4 py-2 text-start", kind === p.id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
              <span className="font-medium">{tr(p.label)}</span>
              <span className="text-sm text-muted-foreground">{tr(p.line)}</span>
            </button>
          ))}
        </fieldset>
        {!stand && (
          <Field>
            <FieldLabel htmlFor="sp-name">{tr({ ar: "اسم الستاند (اختياري)", en: "Stand name (optional)" })}</FieldLabel>
            <Input id="sp-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor="sp-place">{tr({ ar: "المكان", en: "Place" })}</FieldLabel>
          <Input id="sp-place" value={place} onChange={(e) => setPlace(e.target.value)} required placeholder={tr(k.placeHint)} className="h-11" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="sp-from">{tr({ ar: "من", en: "From" })}</FieldLabel>
            <Input id="sp-from" type="date" value={from} onChange={(e) => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value) }} required className="h-11" dir="ltr" />
          </Field>
          <Field>
            <FieldLabel htmlFor="sp-to">{tr({ ar: "إلى", en: "To" })}</FieldLabel>
            <Input id="sp-to" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} required className="h-11" dir="ltr" />
          </Field>
        </div>
      </form>
    </Panel>
  )
}

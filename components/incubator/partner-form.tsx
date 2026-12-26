"use client"

import { useSignInGate } from "@/components/auth/sign-in-gate"

import * as React from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { usePartnerRequests } from "@/components/incubator/partner-requests"
import { useT } from "@/components/providers/lang"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"

const KINDS = [
  { id: "partner", label: { ar: "شريك برنامج", en: "Programme partner" }, line: { ar: "تبني معنا مساراً لقطاعك أو مدينتك", en: "Build a track with us for your sector or city" } },
  { id: "sponsor", label: { ar: "راعي دفعة", en: "Cohort sponsor" }, line: { ar: "تموّل دفعة وترى مشاريعها أولاً", en: "Fund a cohort and see its projects first" } },
  { id: "mentor", label: { ar: "مرشد", en: "Mentor" }, line: { ar: "ساعتان في الشهر مع فريق واحد", en: "Two hours a month with one team" } },
]

export function PartnerForm() {
  const tr = useT()
  const [kind, setKind] = React.useState("partner")
  const [sent, setSent] = React.useState(false)
  const [msg, setMsg] = React.useState("")
  const { account, add } = usePartnerRequests()
  const gate = useSignInGate("incubator")
  if (sent)
    return (
      <div id="form" role="status" className="flex scroll-mt-24 flex-col items-start gap-3 rounded-3xl border bg-card p-7">
        <span className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-5" /></span>
        <p className="text-lg font-semibold">{tr({ ar: "وصل طلبك إلى فريق الحاضنة", en: "Your request reached the incubator team" })}</p>
        <p className="text-muted-foreground">{account ? tr({ ar: "تجده في «طلبات الشراكة» بحالته.", en: "You'll find it with its status under \"My partnership requests\"." }) : tr({ ar: "نرد على بريدك خلال أسبوعين.", en: "We'll reply to your email within two weeks." })}</p>
        <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => { setSent(false); setMsg("") }}>{tr({ ar: "أرسل طلباً آخر", en: "Send another" })}</Button>
      </div>
    )
  return (
    <form id="form" className="flex scroll-mt-24 flex-col gap-5 rounded-3xl border bg-card p-6 md:p-8" onSubmit={(e) => {
      e.preventDefault()
      const email = String(new FormData(e.currentTarget).get("email") ?? "")
      // Sending goes to the incubator team, so it needs an account: the sheet opens here, with the email filled in.
      gate.require(
        () => {
          track("incubator_application", { kind })
          const k = KINDS.find((x) => x.id === kind)!
          add({ about: k.label, to: { ar: "فريق الحاضنة", en: "Incubator team" }, kind: k.label, message: msg.trim() || undefined })
          setSent(true)
        },
        { title: { ar: "سجّل الدخول لإرسال الطلب", en: "Sign in to send the request" }, email, role: "company" },
      )
    }}>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 font-semibold">{tr({ ar: "كيف تريد المشاركة؟", en: "How would you like to take part?" })}</legend>
        <div role="radiogroup" className="grid gap-2 sm:grid-cols-3">
          {KINDS.map((k) => (
            <button key={k.id} type="button" role="radio" aria-checked={kind === k.id} onClick={() => setKind(k.id)} className={cn("flex flex-col gap-1 rounded-2xl border p-3.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", kind === k.id ? "border-foreground bg-secondary-soft" : "hover:border-stone")}>
              <span className="text-sm font-medium">{tr(k.label)}</span>
              <span className="text-xs leading-relaxed text-muted-foreground">{tr(k.line)}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field><FieldLabel htmlFor="pf-org">{tr({ ar: "الجهة", en: "Organisation" })}</FieldLabel><Input id="pf-org" required autoComplete="organization" className="h-11" /></Field>
        <Field><FieldLabel htmlFor="pf-email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel><Input id="pf-email" name="email" type="email" required dir="ltr" inputMode="email" autoComplete="email" defaultValue={account?.email} key={account?.email ?? "none"} className="h-11" /></Field>
      </div>
      <Field><FieldLabel htmlFor="pf-msg">{tr({ ar: "حدثنا أكثر", en: "Tell us more" })} <span className="font-normal text-muted-foreground">{tr({ ar: "(اختياري)", en: "(optional)" })}</span></FieldLabel><Textarea id="pf-msg" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
      <Button type="submit" className="h-12 w-full rounded-full sm:w-fit sm:px-8">{tr({ ar: "أرسل الطلب", en: "Send request" })}</Button>
    </form>
  )
}

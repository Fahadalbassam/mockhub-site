"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Check, CreditCard, Download, Headset } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { Confirm } from "@/components/portal/panel"
import { useLang, useT } from "@/components/providers/lang"
import { INVOICES, PLANS, type PlanId } from "@/lib/data/org-extra"
import { sar } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** Plan and billing, from the account menu. Payments go through Moyasar. */
export function Billing() {
  const tr = useT()
  const lang = useLang()
  const [cycle, setCycle] = React.useState<"monthly" | "yearly">("yearly")
  const [plan, setPlan] = React.useState<PlanId>("growth")
  const [state, setState] = React.useState<"active" | "cancelled">("active")
  const [cancel, setCancel] = React.useState(false)
  const current = PLANS.find((p) => p.id === plan)!

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:flex-row md:items-center md:p-6">
        <div className="flex flex-1 flex-col gap-1">
          <span className="text-sm text-muted-foreground">{tr({ ar: "خطتك الحالية", en: "Your current plan" })}</span>
          <span className="flex flex-wrap items-center gap-2 text-xl font-semibold">
            {tr(current.name)} · {cycle === "yearly" ? tr({ ar: "سنوي", en: "Yearly" }) : tr({ ar: "شهري", en: "Monthly" })}
            <StateBadge tone={state === "active" ? "sand" : "danger"}>{state === "active" ? tr({ ar: "يتجدد بعد 12 يوماً", en: "Renews in 12 days" }) : tr({ ar: "ينتهي في 19 ديسمبر", en: "Ends on 19 Dec" })}</StateBadge>
          </span>
          <span className="text-sm text-muted-foreground">{tr(current.line)}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {state === "active" ? (
            <Button variant="ghost" className="h-11 rounded-full text-destructive hover:text-destructive" onClick={() => setCancel(true)}>{tr({ ar: "إلغاء التجديد", en: "Cancel renewal" })}</Button>
          ) : (
            <Button className="h-11 rounded-full px-5" onClick={() => { setState("active"); toast(tr({ ar: "عاد التجديد التلقائي", en: "Auto-renewal is back on" })) }}>{tr({ ar: "تجديد", en: "Renew" })}</Button>
          )}
        </div>
      </section>

      <Section
        title={tr({ ar: "الخطط", en: "Plans" })}
        action={
          <div role="radiogroup" className="flex rounded-full border p-1">
            {(["monthly", "yearly"] as const).map((c) => (
              <button key={c} type="button" role="radio" aria-checked={cycle === c} onClick={() => setCycle(c)} className={cn("h-9 rounded-full px-4 text-sm", cycle === c && "bg-foreground text-background")}>
                {c === "monthly" ? tr({ ar: "شهري", en: "Monthly" }) : tr({ ar: "سنوي · شهران مجاناً", en: "Yearly · two months free" })}
              </button>
            ))}
          </div>
        }
      >
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {PLANS.map((p) => {
            const on = p.id === plan
            return (
              <div key={p.id} className={cn("flex w-[78%] shrink-0 snap-start flex-col gap-4 rounded-3xl border bg-card p-5 sm:w-[46%] lg:w-auto", on && "border-foreground")}>
                <div className="flex flex-col gap-1">
                  <span className="text-lg font-semibold">{tr(p.name)}</span>
                  <span className="text-sm text-muted-foreground">{tr(p.line)}</span>
                </div>
                <span className="text-2xl font-semibold tabular">
                  {p.monthly === 0 ? tr({ ar: "حسب الاحتياج", en: "Tailored" }) : sar(lang, cycle === "monthly" ? p.monthly : p.yearly)}
                  {p.monthly > 0 && <span className="ms-1 text-sm font-normal text-muted-foreground">{cycle === "monthly" ? tr({ ar: "/ شهر", en: "/ month" }) : tr({ ar: "/ سنة", en: "/ year" })}</span>}
                </span>
                <ul className="flex flex-1 flex-col gap-2 text-sm">
                  {p.features.map((f, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0" />{tr(f)}</li>)}
                </ul>
                {p.id === "enterprise" ? (
                  <Button variant="outline" className="h-11 rounded-full" onClick={() => toast(tr({ ar: "سيتواصل معك فريق المبيعات خلال يوم عمل", en: "Sales will contact you within a working day" }))}><Headset className="size-4" /> {tr({ ar: "تواصل مع المبيعات", en: "Contact sales" })}</Button>
                ) : on ? (
                  <Button variant="outline" className="h-11 rounded-full" disabled>{tr({ ar: "خطتك الحالية", en: "Current plan" })}</Button>
                ) : (
                  <Button className="h-11 rounded-full" onClick={() => { setPlan(p.id); toast(tr({ ar: "تغيّرت الخطة. يُحتسب الفرق في الفاتورة القادمة.", en: "Plan changed. The difference is prorated on the next invoice." })) }}>{tr({ ar: "التحويل لهذه الخطة", en: "Switch to this plan" })}</Button>
                )}
              </div>
            )
          })}
        </div>
      </Section>

      <Section title={tr({ ar: "طريقة الدفع", en: "Payment method" })}>
        <div className="flex flex-wrap items-center gap-4 rounded-3xl border bg-card p-5">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-muted"><CreditCard className="size-5" /></span>
          <div className="flex flex-1 flex-col">
            <span className="font-medium" dir="ltr">mada •••• 4417</span>
            <span className="text-sm text-muted-foreground">{tr({ ar: "تنتهي 08/2028 · الدفع عبر ميسر", en: "Expires 08/2028 · paid through Moyasar" })}</span>
          </div>
          <Button variant="outline" className="h-11 rounded-full" onClick={() => toast(tr({ ar: "تنتقل إلى صفحة ميسر الآمنة لتحديث البطاقة", en: "You'll go to Moyasar's secure page to update the card" }))}>{tr({ ar: "تحديث البطاقة", en: "Update card" })}</Button>
        </div>
      </Section>

      <Section title={tr({ ar: "الفواتير الضريبية", en: "Tax invoices" })}>
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {INVOICES.map((inv) => (
            <li key={inv.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{tr(inv.plan)}</span>
                <span className="truncate text-sm text-muted-foreground"><span dir="ltr">{inv.id}</span> · {tr(inv.date)}</span>
              </div>
              {/* Phones: amount over its status in one narrow column; wider screens keep one line. */}
              <div className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
                <span className="whitespace-nowrap text-sm tabular">{sar(lang, inv.amount + inv.vat)} <span className="hidden text-muted-foreground sm:inline">{tr({ ar: "شامل الضريبة", en: "incl. VAT" })}</span></span>
                <StateBadge tone="success">{tr({ ar: "مدفوعة", en: "Paid" })}</StateBadge>
              </div>
              <Button variant="ghost" size="icon" className="size-11 shrink-0 rounded-full" aria-label={tr({ ar: "تنزيل الفاتورة", en: "Download invoice" })} onClick={() => toast(tr({ ar: "جُهّزت الفاتورة الضريبية PDF", en: "Tax invoice PDF ready" }))}><Download className="size-4" /></Button>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">{tr({ ar: "المبالغ شاملة ضريبة القيمة المضافة. فواتير إلكترونية متوافقة مع متطلبات هيئة الزكاة والضريبة والجمارك.", en: "Amounts include VAT. E-invoices compliant with ZATCA requirements." })}</p>
      </Section>

      <Confirm
        open={cancel}
        onOpenChange={setCancel}
        title={tr({ ar: "إلغاء التجديد التلقائي؟", en: "Cancel auto-renewal?" })}
        description={tr({ ar: "تبقى الخطة فعالة حتى 19 ديسمبر، ثم تتوقف الوظائف النشطة عن استقبال طلبات جديدة. يمكنك التجديد في أي وقت.", en: "Your plan stays active until 19 Dec; after that, active jobs stop taking new applications. You can renew any time." })}
        action={tr({ ar: "إلغاء التجديد", en: "Cancel renewal" })}
        onConfirm={() => { setState("cancelled"); setCancel(false); toast(tr({ ar: "أُلغي التجديد التلقائي", en: "Auto-renewal cancelled" })) }}
      />
    </div>
  )
}

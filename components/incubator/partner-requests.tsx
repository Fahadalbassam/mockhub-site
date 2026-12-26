"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { useKept } from "@/components/jobs-public/use-kept"
import { useLang, useT } from "@/components/providers/lang"
import { PARTNER_STATUS, partnerStatusOf, seededPartnerRequests, type PartnerRequest, type PartnerStatus } from "@/lib/data/incubator"
import { useRecords } from "@/lib/records"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { cn } from "@/lib/utils"

const TONE: Record<PartnerStatus, Tone> = { sent: "outline", review: "sand", accepted: "success", declined: "danger" }
const ORDER: PartnerStatus[] = ["sent", "review", "accepted"]

/** The signed-in sender's partnership and sponsorship requests. Companies open with their earlier ones. */
export function usePartnerRequests() {
  const { account, value, set } = useKept<PartnerRequest[] | null>("partnerRequests", null)
  const list = React.useMemo(() => value ?? (account?.role === "company" ? seededPartnerRequests() : []), [value, account?.role])
  const add = React.useCallback(
    (r: Omit<PartnerRequest, "id" | "at" | "status">) => {
      const next: PartnerRequest = { ...r, id: `pr-${Date.now().toString(36)}`, at: Date.now(), status: "sent" }
      set((prev) => [next, ...(prev ?? (account?.role === "company" ? seededPartnerRequests() : []))])
    },
    [set, account?.role],
  )
  return { account, list, add }
}

export function PartnerRequests({ compact = false }: { compact?: boolean }) {
  const tr = useT()
  const lang = useLang()
  const { account, list } = usePartnerRequests()
  const gate = useSignInGate("incubator")
  // The university's answer to research requests comes back through the shared records.
  const answered = useRecords<{ id: string; state: PartnerStatus }>("partnership")
  // Reserve the signed-out card's height until the browser knows who is signed in (no jump).
  // Compact (on the partners page): only people who have sent something see the list; nobody else needs a sign-in box there.
  if (compact && (!account || list.length === 0)) return null
  if (account === undefined) return <div aria-hidden className="min-h-40 rounded-3xl border bg-card" />
  const date = new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "short" })

  return (
    <section id="requests" className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{tr({ ar: "طلبات الشراكة", en: "My partnership requests" })}</h2>
          <p className="text-sm text-muted-foreground">{tr({ ar: "نرد على كل طلب خلال أسبوعين، ويصلك الرد هنا وعلى بريدك.", en: "We answer every request within two weeks; the reply shows here and in your email." })}</p>
        </div>
        {account && list.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Button render={<Link href="/partners#form" />} variant="outline" className="h-10 rounded-full px-4">{tr({ ar: "أرسل طلباً آخر", en: "Send another" })}</Button>
            {!compact && <Button render={<Link href="/research" />} variant="ghost" className="h-10 rounded-full px-4">{tr({ ar: "اطلب شراكة على بحث", en: "Request a research partnership" })}</Button>}
          </div>
        )}
      </div>
      {account === null ? (
        <div className="flex flex-col items-start gap-3 rounded-3xl border border-dashed p-6">
          <p className="text-muted-foreground">{tr({ ar: "سجّل الدخول لتتابع طلباتك وحالتها.", en: "Sign in to follow your requests and their status." })}</p>
          <Button className="h-11 rounded-full px-6" onClick={() => gate.require(() => {}, { title: { ar: "سجّل الدخول لتتابع طلباتك", en: "Sign in to follow your requests" } })}>{tr({ ar: "تسجيل الدخول", en: "Sign in" })}</Button>
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-3xl border border-dashed p-6">
          <p className="text-muted-foreground">{tr({ ar: "لم ترسل طلب شراكة بعد.", en: "You haven't sent a partnership request yet." })}</p>
          <div className="flex flex-wrap gap-2">
            <Button render={<Link href="/partners#form" />} className="h-11 rounded-full px-5">{tr({ ar: "أرسل طلباً", en: "Send a request" })}</Button>
            <Button render={<Link href="/research" />} variant="outline" className="h-11 rounded-full px-5">{tr({ ar: "الأبحاث الجاهزة للشراكة", en: "Research ready for partners" })}</Button>
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((r) => {
            const status = (r.record && answered.find((x) => x.id === r.record)?.state) || partnerStatusOf(r)
            const step = status === "declined" ? 2 : ORDER.indexOf(status)
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
                <div className="flex flex-wrap items-start gap-2">
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{tr(r.about)}</span>
                    <span className="text-sm text-muted-foreground">{tr(r.kind)} · {tr(r.to)} · {date.format(new Date(r.at))}</span>
                  </span>
                  <StateBadge tone={TONE[status]}>{tr(PARTNER_STATUS[status])}</StateBadge>
                </div>
                <ol className="grid grid-cols-3 gap-2" aria-label={tr({ ar: "مراحل الطلب", en: "Request stages" })}>
                  {[PARTNER_STATUS.sent, PARTNER_STATUS.review, status === "declined" ? PARTNER_STATUS.declined : { ar: "القرار", en: "Decision" }].map((s, i) => (
                    <li key={i} className="flex flex-col gap-1.5">
                      <span className={cn("h-1.5 rounded-full", i <= step ? (status === "declined" && i === 2 ? "bg-destructive" : "bg-foreground") : "bg-muted")} />
                      <span className={cn("text-xs", i <= step ? "font-medium" : "text-muted-foreground")}>{tr(s)}</span>
                    </li>
                  ))}
                </ol>
                {r.message && !compact && <p className="text-sm text-muted-foreground">{r.message}</p>}
                {r.reply && <p className="rounded-2xl bg-muted px-4 py-3 text-sm">{tr(r.reply)}</p>}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { Confirm } from "@/components/portal/panel"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useT } from "@/components/providers/lang"
import { ago, personById, VERIFICATIONS } from "@/lib/data"

type V = (typeof VERIFICATIONS)[number]
const STATE = { requested: { ar: "بانتظار القرار", en: "Waiting" }, approved: { ar: "موثقة", en: "Verified" }, rejected: { ar: "مرفوضة", en: "Rejected" } }

/** Requests to verify graduates' certificates and enrolment letters. */
export function VerificationsQueue() {
  const tr = useT()
  const [list, setList] = React.useState<V[]>(VERIFICATIONS)
  const [tab, setTab] = React.useState<"requested" | "done">("requested")
  const [confirm, setConfirm] = React.useState<{ id: string; to: "approved" | "rejected" } | null>(null)
  const shown = list.filter((v) => (tab === "requested" ? v.state === "requested" : v.state !== "requested"))
  const target = confirm ? list.find((v) => v.id === confirm.id) : undefined

  return (
    <div className="flex flex-col gap-5">
      <Tabs value={tab} onValueChange={(v) => setTab(v as "requested" | "done")}>
        <TabsList className="h-11">
          <TabsTrigger value="requested" className="h-9 px-4">{tr({ ar: "بانتظار القرار", en: "Waiting" })}</TabsTrigger>
          <TabsTrigger value="done" className="h-9 px-4">{tr({ ar: "تم البت فيها", en: "Decided" })}</TabsTrigger>
        </TabsList>
      </Tabs>
      {shown.length === 0 ? (
        <Empty className="rounded-3xl border border-dashed py-14">
          <EmptyHeader>
            <EmptyTitle>{tr({ ar: "لا طلبات بانتظاركم", en: "Nothing waiting for you" })}</EmptyTitle>
            <EmptyDescription>{tr({ ar: "تصلكم الطلبات الجديدة في التنبيهات.", en: "New requests arrive in your notifications." })}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((v) => {
            const p = personById(v.person)
            return (
              <li key={v.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <UserAvatar name={tr(p.name)} className="size-11" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(p.name)} <StateBadge tone={toneOf(v.state)}>{tr(STATE[v.state])}</StateBadge></span>
                  <span className="text-sm">{tr(v.degree)} · <span className="tabular">{v.year}</span></span>
                  <span className="text-sm text-muted-foreground">{tr({ ar: "طلبتها: ", en: "Requested by " })}{tr(v.requester)} · {tr(ago(v.days))}</span>
                </div>
                {v.state === "requested" && (
                  <div className="flex gap-2">
                    <Button className="h-10 rounded-full px-5" onClick={() => setConfirm({ id: v.id, to: "approved" })}>{tr({ ar: "توثيق", en: "Verify" })}</Button>
                    <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => setConfirm({ id: v.id, to: "rejected" })}>{tr({ ar: "رفض", en: "Reject" })}</Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
      <Confirm
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        destructive={confirm?.to === "rejected"}
        title={confirm?.to === "approved" ? tr({ ar: "توثيق الشهادة؟", en: "Verify this credential?" }) : tr({ ar: "رفض الطلب؟", en: "Reject this request?" })}
        description={
          target
            ? confirm?.to === "approved"
              ? tr({ ar: `ستظهر علامة «موثقة من الجامعة» على ${target.degree.ar} لدى ${target.requester.ar}.`, en: `${target.requester.en} will see "${target.degree.en}" marked as verified by the university.` })
              : tr({ ar: "يُبلغ صاحب الطلب أن البيانات لا تطابق سجلات الجامعة، ويمكنه الطلب مجدداً.", en: "The requester is told the details don't match university records; they can request again." })
            : ""
        }
        action={confirm?.to === "approved" ? tr({ ar: "توثيق", en: "Verify" }) : tr({ ar: "رفض", en: "Reject" })}
        onConfirm={() => {
          if (!confirm) return
          setList((l) => l.map((v) => (v.id === confirm.id ? { ...v, state: confirm.to } : v)))
          toast(confirm.to === "approved" ? tr({ ar: "وُثقت الشهادة", en: "Credential verified" }) : tr({ ar: "رُفض الطلب", en: "Request rejected" }))
          setConfirm(null)
        }}
      />
    </div>
  )
}

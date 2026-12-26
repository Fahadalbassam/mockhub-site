"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Message, MessageContent, MessageFooter, MessageHeader } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Panel, Confirm } from "@/components/portal/panel"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import { useViewLog } from "@/components/admin/record-sheet"
import { messageReportAction } from "@/lib/server/admin-actions"
import { MESSAGE_REPORT_LABELS, type MessageReport, type MessageReportDecision, type ReportedLine } from "@/lib/data/admin-message-reports"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const TONE: Record<MessageReportDecision, Tone> = { removed: "danger", warned: "sand", dismissed: "neutral" }

export function MessageReports({ reports, decisions: initial, canAct, start }: { reports: MessageReport[]; decisions: Record<string, MessageReportDecision>; canAct: boolean; start?: string }) {
  const tr = useT()
  const lang = useLang()
  const log = useViewLog()
  const [decisions, setDecisions] = React.useState(initial)
  const [open, setOpen] = React.useState<string | null>(null)
  const [confirm, setConfirm] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const current = reports.find((r) => r.id === open) ?? null
  const openCount = reports.filter((r) => !decisions[r.id]).length

  // Opening a report shows private messages, so it is written to the audit log.
  const show = React.useCallback((id: string) => {
    setOpen(id)
    log(`msgreport:${id}`)
  }, [log])

  // A link straight to one report (from the overview or the audit log) opens it.
  const started = React.useRef(false)
  React.useEffect(() => {
    if (started.current || !start || !reports.some((r) => r.id === start)) return
    started.current = true
    queueMicrotask(() => show(start))
  }, [start, reports, show])

  const act = async (r: MessageReport, value: MessageReportDecision) => {
    setBusy(true)
    const res = await messageReportAction(r.id, value)
    setBusy(false)
    if (res?.error) {
      toast(tr({ ar: "تعذّر حفظ القرار. سجّل الدخول من جديد.", en: "Couldn't save the decision. Sign in again." }))
      return
    }
    setDecisions((d) => ({ ...d, [r.id]: value }))
    if (res?.next) window.history.replaceState(null, "", res.next)
    toast(tr(value === "removed" ? { ar: "أُزيلت الرسالة من المحادثة", en: "The message was removed from the conversation" } : value === "warned" ? { ar: "وصل المرسل تنبيه بسياسة الرسائل", en: "The sender was warned about the messaging policy" } : { ar: "رُفض البلاغ", en: "Report dismissed" }))
    setOpen(null)
  }

  const line = (m: ReportedLine, r: MessageReport, reported = false) => {
    const sender = m.from === "sender"
    return (
      <Message align={sender ? "start" : "end"}>
        <MessageContent>
          {reported && <MessageHeader>{tr({ ar: "الرسالة المُبلَّغ عنها", en: "The reported message" })}</MessageHeader>}
          <Bubble variant={reported ? "destructive" : sender ? "secondary" : "muted"} align={sender ? "start" : "end"}>
            <BubbleContent className={cn("rounded-2xl px-3.5 py-2.5", reported && "border-destructive/40")}>{tr(m.text)}</BubbleContent>
          </Bubble>
          <MessageFooter className="tabular">{tr(sender ? r.sender.name : r.reporter.name)} · {m.time}</MessageFooter>
        </MessageContent>
      </Message>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-start gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        {tr({ ar: "لا يتصفح الفريق المحادثات الخاصة. يظهر هنا الرسالة المُبلَّغ عنها ورسالتان قبلها وبعدها فقط، وفتح أي بلاغ يُسجّل باسمك.", en: "Staff don't browse private conversations. Only the reported message and two messages either side show here, and opening a report is logged under your name." })}
      </p>
      <h2 className="text-lg font-semibold">{tr({ ar: "البلاغات", en: "Reports" })} <span className="font-normal text-muted-foreground">{lang === "ar" ? `${num(lang, openCount)} مفتوحة` : `${openCount} open`}</span></h2>
      <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
        {reports.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => show(r.id)} className="flex min-h-16 w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 text-start transition-colors hover:bg-muted/60">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-medium">{tr(r.reason)}</span>
                <span className="text-sm text-muted-foreground">{tr(r.context)} · {tr({ ar: "المرسل", en: "Sender" })}: {tr(r.sender.name)} · {r.days === 0 ? tr({ ar: "اليوم", en: "Today" }) : lang === "ar" ? `قبل ${r.days} يوم` : `${r.days} day(s) ago`}</span>
              </span>
              {decisions[r.id] ? <StateBadge tone={TONE[decisions[r.id]]}>{tr(MESSAGE_REPORT_LABELS[decisions[r.id]])}</StateBadge> : <StateBadge tone="outline">{tr({ ar: "مفتوح", en: "Open" })}</StateBadge>}
            </button>
          </li>
        ))}
      </ul>

      <Panel
        open={!!current}
        onOpenChange={(o) => !o && setOpen(null)}
        title={current ? tr(current.reason) : ""}
        description={current ? tr(current.context) : undefined}
        footer={
          current && canAct && !decisions[current.id] && (
            <div className="flex flex-wrap gap-2">
              <Button variant="destructive" className="h-11 rounded-full" disabled={busy} onClick={() => setConfirm(true)}>{tr({ ar: "إزالة الرسالة", en: "Remove message" })}</Button>
              <Button variant="outline" className="h-11 rounded-full" disabled={busy} onClick={() => act(current, "warned")}>{tr({ ar: "تنبيه المرسل", en: "Warn sender" })}</Button>
              <Button variant="ghost" className="h-11 rounded-full" disabled={busy} onClick={() => act(current, "dismissed")}>{tr({ ar: "رفض البلاغ", en: "Dismiss" })}</Button>
            </div>
          )
        }
      >
        {current && (
          <div className="flex flex-col gap-4 text-sm">
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-muted p-4">
              <div><dt className="text-muted-foreground">{tr({ ar: "المُبلِّغ", en: "Reported by" })}</dt><dd className="font-medium">{tr(current.reporter.name)} · {tr(current.reporter.kind)}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "المرسل", en: "Sender" })}</dt><dd className="font-medium">{tr(current.sender.name)} · {tr(current.sender.kind)}</dd></div>
              <div className="col-span-2"><dt className="text-muted-foreground">{tr({ ar: "السبب", en: "Reason" })}</dt><dd className="font-medium">{tr(current.reason)}</dd></div>
            </dl>
            <div className="flex flex-col gap-3 rounded-2xl border p-3">
              {current.before.map((m, i) => <React.Fragment key={`b${i}`}>{line(m, current)}</React.Fragment>)}
              {line(current.message, current, true)}
              {current.after.map((m, i) => <React.Fragment key={`a${i}`}>{line(m, current)}</React.Fragment>)}
            </div>
            {decisions[current.id] && <p className="text-muted-foreground">{tr({ ar: "القرار:", en: "Decision:" })} {tr(MESSAGE_REPORT_LABELS[decisions[current.id]])}</p>}
            {!canAct && <p className="text-muted-foreground">{tr({ ar: "للاطلاع فقط. القرار يتخذه مشرف المحتوى.", en: "Read only. A moderator takes the decision." })}</p>}
            <p className="text-xs text-muted-foreground">{tr({ ar: "فتح هذا البلاغ وكل قرار فيه يُسجّلان في سجل التدقيق باسمك.", en: "Opening this report and every decision on it are written to the audit log under your name." })}</p>
          </div>
        )}
      </Panel>

      <Confirm
        open={confirm && !!current}
        onOpenChange={(o) => !o && setConfirm(false)}
        title={tr({ ar: "إزالة الرسالة؟", en: "Remove this message?" })}
        description={tr({ ar: "تختفي الرسالة من المحادثة عند الطرفين ويحل محلها سطر يقول إن فريق موك هب أزالها. يصل المرسل إشعار بالسبب.", en: "The message disappears for both people and a line says MockHub removed it. The sender is told why." })}
        action={tr({ ar: "إزالة", en: "Remove" })}
        onConfirm={() => {
          setConfirm(false)
          if (current) void act(current, "removed")
        }}
      />
    </div>
  )
}

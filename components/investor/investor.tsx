"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, CalendarPlus, Download, FileText, MessagesSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { UserAvatar } from "@/components/shell/user-avatar"
import { StateBadge } from "@/components/portal/state-badge"
import { WelcomeChecklist } from "@/components/portal/welcome-checklist"
import { Panel } from "@/components/me/panel"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { DOCUMENTS, INVESTMENTS, INVESTOR_MEETINGS, PORTFOLIO_UPDATES } from "@/lib/data/personal"
import { sar, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** One portfolio update, read like a short letter: date and company in the margin, the news beside it. */
function UpdateRow({ u, lead }: { u: (typeof PORTFOLIO_UPDATES)[number]; lead?: boolean }) {
  const tr = useT()
  return (
    <article className="grid gap-2 px-5 py-5 md:grid-cols-[9.5rem_1fr] md:gap-6 md:px-6">
      <div className="flex flex-col text-sm text-muted-foreground">
        <span className="tabular">{tr(u.date)}</span>
        <span className="font-medium text-foreground">{tr(u.company)}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <h3 className={cn("font-semibold", lead ? "text-lg" : "text-base")}>{tr(u.title)}</h3>
        <p className="leading-relaxed text-ink-soft">{tr(u.body)}</p>
        {u.figure && <p className="w-fit border-s-2 border-foreground/70 ps-2.5 text-sm font-medium tabular">{tr(u.figure)}</p>}
      </div>
    </article>
  )
}

function downloadToast(tr: ReturnType<typeof useT>) {
  toast(tr({ ar: "بدأ التنزيل", en: "Download started" }))
}

/**
 * The investor's room: a quiet ledger of holdings, the latest letters from the portfolio,
 * and on the side what comes next (the meeting, new documents, the person to talk to).
 */
export function InvestorHome() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const invested = INVESTMENTS.filter((i) => i.status.en === "Active").reduce((n, i) => n + i.amount, 0)
  const committed = INVESTMENTS.filter((i) => i.status.en === "Commitment").reduce((n, i) => n + i.amount, 0)
  const first = account?.name.split(" ")[0] ?? ""
  const next = INVESTOR_MEETINGS.find((m) => m.state === "scheduled")
  const more = (href: string, label: { ar: string; en: string }) => (
    <Link href={href} className="flex min-h-10 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">{tr(label)} <Go className="size-4" /></Link>
  )
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold md:text-[1.75rem]">{account ? tr({ ar: `أهلاً ${first}`, en: `Welcome, ${first}` }) : "\u00a0"}</h1>
          <p className="text-muted-foreground">
            {next
              ? tr({ ar: `اجتماعك القادم مع موك هب ${next.when.ar}. وهذه آخر أخبار محفظتك.`, en: `Your next meeting with MockHub is ${next.when.en}. Here is the latest from your portfolio.` })
              : tr({ ar: "استثماراتك مع موك هب، وآخر ما وصل من المحفظة.", en: "Your investments with MockHub, and the latest from the portfolio." })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button render={<Link href="/investor/messages" />} variant="outline" className="h-11 rounded-full px-5"><MessagesSquare className="size-4" /> {tr({ ar: "مراسلة موك هب", en: "Message MockHub" })}</Button>
          <Button render={<Link href="/investor/meetings" />} className="h-11 rounded-full px-5"><CalendarPlus className="size-4" /> {tr({ ar: "طلب اجتماع", en: "Request a meeting" })}</Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="flex min-w-0 flex-col gap-8">
          {/* Holdings ledger with its two totals */}
          <Section title={tr({ ar: "استثماراتي", en: "My investments" })}>
            <div className="overflow-hidden rounded-3xl border bg-card">
              <dl className="grid grid-cols-2 border-b">
                <div className="flex flex-col gap-1.5 p-5 md:p-6">
                  <dt className="text-sm text-muted-foreground">{tr({ ar: "المستثمر", en: "Invested" })}</dt>
                  <dd className="whitespace-nowrap text-lg font-semibold leading-tight tabular sm:text-2xl md:text-[1.75rem]">{sar(lang, invested)}</dd>
                  <dd className="text-sm text-muted-foreground">{tr({ ar: "في مشروعين نشطين", en: "In two active holdings" })}</dd>
                </div>
                <div className="flex flex-col gap-1.5 border-s p-5 md:p-6">
                  <dt className="text-sm text-muted-foreground">{tr({ ar: "الالتزامات", en: "Committed" })}</dt>
                  <dd className="whitespace-nowrap text-lg font-semibold leading-tight tabular sm:text-2xl md:text-[1.75rem]">{sar(lang, committed)}</dd>
                  <dd className="text-sm text-muted-foreground">{tr({ ar: "جولة وظائف موك هب، الربع الأول 2027", en: "MockHub Jobs round, Q1 2027" })}</dd>
                </div>
              </dl>
              <ul className="flex flex-col divide-y">
                {INVESTMENTS.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 md:px-6">
                    <span className="flex min-w-0 flex-1 basis-full flex-col sm:basis-auto">
                      <span className="font-medium">{tr(i.name)}</span>
                      <span className="text-sm text-muted-foreground">{tr(i.stake)} · {tr(i.date)}</span>
                    </span>
                    <span className="me-auto font-semibold tabular sm:me-0">{sar(lang, i.amount)}</span>
                    <StateBadge tone={i.status.en === "Active" ? "sand" : "outline"} className="min-w-20 justify-center">{tr(i.status)}</StateBadge>
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section title={tr({ ar: "من المحفظة", en: "From the portfolio" })} action={more("/investor/updates", { ar: "كل التحديثات", en: "All updates" })}>
            <div className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
              {PORTFOLIO_UPDATES.slice(0, 2).map((u, i) => <UpdateRow key={u.id} u={u} lead={i === 0} />)}
            </div>
          </Section>
        </div>

        <aside className="flex min-w-0 flex-col gap-8">
          {next && (
            <Section title={tr({ ar: "الاجتماع القادم", en: "Next meeting" })}>
              <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6">
                <div className="flex items-start gap-4">
                  <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                    <span className="text-xl font-semibold leading-none tabular">14</span>
                    <span className="text-xs">{tr({ ar: "ديسمبر", en: "Dec" })}</span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-semibold">{tr(next.title)}</span>
                    <span className="text-sm text-muted-foreground tabular">{tr(next.when)}</span>
                    <span className="text-sm text-muted-foreground">{tr(next.with)} · {tr({ ar: "اجتماع مرئي", en: "Video meeting" })}</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => toast(tr({ ar: "أُضيف الاجتماع إلى تقويمك", en: "Added to your calendar" }))}><CalendarPlus className="size-4" /> {tr({ ar: "إلى التقويم", en: "Add to calendar" })}</Button>
                  <Button render={<Link href="/investor/meetings" />} variant="ghost" className="h-10 rounded-full px-4">{tr({ ar: "كل الاجتماعات", en: "All meetings" })}</Button>
                </div>
              </div>
            </Section>
          )}

          <Section title={tr({ ar: "مستندات جديدة", en: "New documents" })} action={more("/investor/documents", { ar: "كل المستندات", en: "All documents" })}>
            <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
              {DOCUMENTS.slice(0, 2).map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-5 py-3.5">
                  <FileText className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{tr(d.kind)}</span>
                    <span className="truncate text-sm text-muted-foreground tabular">{tr(d.date)} · <span dir="ltr">{d.size}</span></span>
                  </span>
                  <Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={`${tr({ ar: "تنزيل", en: "Download" })} ${d.name}`} onClick={() => downloadToast(tr)}><Download className="size-4" /></Button>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={tr({ ar: "جهة تواصلك في موك هب", en: "Your contact at MockHub" })}>
            <div className="flex items-center gap-3 rounded-3xl border bg-card p-5">
              <UserAvatar name={tr({ ar: "فريق موك هب", en: "MockHub team" })} className="size-12" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{tr({ ar: "فريق موك هب", en: "MockHub team" })}</span>
                <span className="text-sm text-muted-foreground">{tr({ ar: "علاقات المستثمرين", en: "Investor relations" })}</span>
              </span>
              <Button render={<Link href="/investor/messages" />} variant="outline" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "مراسلة", en: "Message" })}><MessagesSquare className="size-4" /></Button>
            </div>
          </Section>
        </aside>
      </div>

      <WelcomeChecklist />
    </div>
  )
}

export function InvestorDocuments() {
  const tr = useT()
  return (
    <div className="max-w-4xl overflow-hidden rounded-3xl border bg-card">
      <div className="hidden grid-cols-[1fr_10rem_6rem_2.5rem] gap-4 border-b px-5 py-2.5 text-xs text-muted-foreground md:grid">
        <span>{tr({ ar: "المستند", en: "Document" })}</span>
        <span>{tr({ ar: "التاريخ", en: "Date" })}</span>
        <span>{tr({ ar: "الحجم", en: "Size" })}</span>
        <span className="sr-only">{tr({ ar: "تنزيل", en: "Download" })}</span>
      </div>
      <ul className="flex flex-col divide-y">
        {DOCUMENTS.map((d) => (
          <li key={d.id} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40 md:grid md:grid-cols-[1fr_10rem_6rem_2.5rem] md:gap-4">
            <span className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted"><FileText className="size-5" aria-hidden /></span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{tr(d.kind)}</span>
                <span className="truncate text-sm text-muted-foreground" dir="ltr">{d.name}</span>
                <span className="text-sm text-muted-foreground tabular md:hidden">{tr(d.date)} · <span dir="ltr">{d.size}</span></span>
              </span>
            </span>
            <span className="hidden text-sm tabular md:block">{tr(d.date)}</span>
            <span className="hidden text-sm tabular text-muted-foreground md:block"><span dir="ltr">{d.size}</span></span>
            <Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={`${tr({ ar: "تنزيل", en: "Download" })} ${d.name}`} onClick={() => downloadToast(tr)}><Download className="size-4" /></Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const MEETING_GROUP: Record<(typeof INVESTOR_MEETINGS)[number]["state"], Txt> = {
  scheduled: { ar: "القادمة", en: "Coming up" },
  requested: { ar: "بانتظار تأكيد موك هب", en: "Waiting for MockHub to confirm" },
  done: { ar: "السابقة", en: "Past" },
}

export function InvestorMeetings() {
  const tr = useT()
  const [list, setList] = React.useState(INVESTOR_MEETINGS)
  const [open, setOpen] = React.useState(false)
  const [topic, setTopic] = React.useState("")
  const [mode, setMode] = React.useState<"video" | "office">("video")
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Button className="h-11 w-fit rounded-full px-5" onClick={() => setOpen(true)}><CalendarPlus className="size-4" /> {tr({ ar: "طلب اجتماع", en: "Request a meeting" })}</Button>
      {(["scheduled", "requested", "done"] as const).map((state) => {
        const rows = list.filter((m) => m.state === state)
        if (rows.length === 0) return null
        return (
          <Section key={state} title={tr(MEETING_GROUP[state])}>
            <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
              {rows.map((m) => (
                <li key={m.id} className={cn("flex flex-wrap items-center justify-between gap-3 px-5 py-4", state === "done" && "text-muted-foreground")}>
                  <span className="flex min-w-0 flex-col">
                    <span className={cn("font-semibold", state === "done" ? "text-ink-soft" : "text-foreground")}>{tr(m.title)}</span>
                    <span className="text-sm text-muted-foreground tabular">{tr(m.with)} · {tr(m.when)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )
      })}
      <Panel
        open={open}
        onOpenChange={setOpen}
        title={tr({ ar: "طلب اجتماع مع موك هب", en: "Request a meeting with MockHub" })}
        footer={
          <Button
            className="h-12 rounded-full"
            disabled={topic.trim().length < 3}
            onClick={() => {
              setList((l) => [{ id: `n${l.length + 1}`, title: { ar: topic, en: topic }, when: { ar: "يقترح فريق موك هب موعداً", en: "MockHub's team will suggest a time" }, with: { ar: "فريق موك هب", en: "MockHub team" }, state: "requested" }, ...l])
              setOpen(false)
              setTopic("")
              toast(tr({ ar: "أُرسل الطلب إلى فريق موك هب", en: "Request sent to MockHub's team" }))
            }}
          >
            {tr({ ar: "إرسال", en: "Send" })}
          </Button>
        }
      >
        <Field><FieldLabel htmlFor="mt-topic">{tr({ ar: "الموضوع", en: "Topic" })}</FieldLabel><Textarea id="mt-topic" rows={3} value={topic} onChange={(e) => setTopic(e.target.value)} /></Field>
        <div role="radiogroup" className="grid grid-cols-2 gap-2">
          {(["video", "office"] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={mode === k} onClick={() => setMode(k)} className={cn("min-h-12 rounded-xl border px-3 text-sm", mode === k ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
              {k === "video" ? tr({ ar: "اجتماع مرئي", en: "Video meeting" }) : tr({ ar: "في مكتب الرياض", en: "At the Riyadh office" })}
            </button>
          ))}
        </div>
      </Panel>
    </div>
  )
}

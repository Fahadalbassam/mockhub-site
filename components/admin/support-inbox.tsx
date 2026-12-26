"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, CheckCheck, MessageSquareText, NotebookPen, RotateCcw, Search, SendHorizontal, UserCheck, UserMinus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageHeader } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from "@/components/ui/message-scroller"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useLang, useT } from "@/components/providers/lang"
import { useViewLog } from "@/components/admin/record-sheet"
import { supportAction, type SupportOp } from "@/lib/server/admin-actions"
import { SAVED_REPLIES, STAFF_NAMES, SUPPORT_PARTY, SUPPORT_PRODUCT, SUPPORT_STATUS, type SupportStatus, type SupportThread } from "@/lib/data/admin-support"
import { num, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type StatusFilter = SupportStatus
type OwnerFilter = "all" | "mine" | "unassigned"

const STATUS_TONE: Record<SupportStatus, Tone> = { open: "ink", waiting: "sand", solved: "neutral" }
const OWNER: Record<OwnerFilter, Txt> = { all: { ar: "الكل", en: "Everyone" }, mine: { ar: "لي", en: "Mine" }, unassigned: { ar: "دون مسؤول", en: "Unassigned" } }

function when(lang: Lang, at: number) {
  return new Date(at).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Riyadh" })
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm", on ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>
      {children}
    </button>
  )
}

/** Short staff name, so the thread reads like a conversation. */
const staffName = (email: string | undefined, me: string, tr: (t: Txt) => string) =>
  !email ? "" : email === me ? tr({ ar: "أنت", en: "You" }) : STAFF_NAMES[email] ? tr(STAFF_NAMES[email]) : email.split("@")[0]

function ThreadList({ threads, active, me, onPick }: { threads: SupportThread[]; active: string | null; me: string; onPick: (id: string) => void }) {
  const tr = useT()
  const lang = useLang()
  const [status, setStatus] = React.useState<StatusFilter>("open")
  const [owner, setOwner] = React.useState<OwnerFilter>("all")
  const [q, setQ] = React.useState("")
  const byOwner = (t: SupportThread) => owner === "all" || (owner === "mine" ? t.assignee === me : !t.assignee)
  const shown = threads.filter((t) => t.status === status && byOwner(t) && (!q || `${t.name.ar} ${t.name.en} ${t.org?.ar ?? ""} ${t.org?.en ?? ""} ${t.subject.ar} ${t.subject.en} ${t.email}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-2.5 border-b p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr({ ar: "الاسم أو الموضوع أو البريد", en: "Name, subject or email" })} aria-label={tr({ ar: "بحث", en: "Search" })} className="h-11 rounded-xl ps-9" />
        </div>
        <div role="group" aria-label={tr({ ar: "الحالة", en: "Status" })} className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {(["open", "waiting", "solved"] as StatusFilter[]).map((s) => (
            <Chip key={s} on={status === s} onClick={() => setStatus(s)}>
              {tr(SUPPORT_STATUS[s])} <span className="tabular opacity-70">{num(lang, threads.filter((t) => t.status === s && byOwner(t)).length)}</span>
            </Chip>
          ))}
        </div>
        <div role="group" aria-label={tr({ ar: "المسؤول", en: "Owner" })} className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
          {(["all", "mine", "unassigned"] as OwnerFilter[]).map((o) => <Chip key={o} on={owner === o} onClick={() => setOwner(o)}>{tr(OWNER[o])}</Chip>)}
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="p-8 text-center text-sm text-muted-foreground">{tr({ ar: "لا محادثات هنا.", en: "No conversations here." })}</p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
          {shown.map((t) => {
            const last = t.messages.filter((m) => m.from !== "note").at(-1) ?? t.messages.at(-1)
            return (
              <li key={t.id}>
                <button type="button" onClick={() => onPick(t.id)} aria-current={active === t.id ? "true" : undefined} className={cn("flex w-full items-start gap-3 rounded-2xl p-3 text-start transition-colors", active === t.id ? "bg-muted" : "hover:bg-muted/60")}>
                  <UserAvatar name={tr(t.org ?? t.name)} className="size-11" tone={t.party === "person" ? "sand" : "muted"} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("truncate", t.status === "open" ? "font-semibold" : "font-medium")}>{tr(t.org ?? t.name)}</span>
                      {last && <span className="shrink-0 text-xs text-muted-foreground tabular">{when(lang, last.at)}</span>}
                    </span>
                    <span className="truncate text-sm">{tr(t.subject)}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {tr(SUPPORT_PARTY[t.party])}{t.org && ` · ${tr(t.name)}`} · {t.assignee ? staffName(t.assignee, me, tr) : tr({ ar: "دون مسؤول", en: "Unassigned" })}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Thread({ t, me, canAct, onBack, onChange }: { t: SupportThread; me: string; canAct: boolean; onBack: () => void; onChange: (next: SupportThread) => void }) {
  const tr = useT()
  const lang = useLang()
  const [text, setText] = React.useState("")
  const [note, setNote] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const who = tr(t.name)

  const run = async (op: SupportOp) => {
    setBusy(true)
    const res = await supportAction(op)
    setBusy(false)
    if (res.error) {
      toast(tr(res.error === "empty" ? { ar: "اكتب شيئاً أولاً.", en: "Write something first." } : { ar: "تعذّر الحفظ. سجّل الدخول من جديد.", en: "Couldn't save. Sign in again." }))
      return null
    }
    if (res.next) window.history.replaceState(null, "", res.next)
    return res
  }

  const send = async () => {
    const body = text.trim()
    if (!body || busy) return
    const res = await run({ op: note ? "note" : "reply", id: t.id, text: body })
    if (!res?.message) return
    setText("")
    onChange({
      ...t,
      messages: [...t.messages, res.message],
      status: note ? t.status : "waiting",
      assignee: !note && !t.assignee ? me : t.assignee,
    })
    if (note) setNote(false)
    else toast(tr({ ar: `وصل ردك إلى ${who}`, en: `Your reply reached ${who}` }))
  }

  const setStatus = async (op: "solve" | "reopen") => {
    if (!(await run({ op, id: t.id }))) return
    onChange({ ...t, status: op === "solve" ? "solved" : "open" })
    toast(tr(op === "solve" ? { ar: "عُلّمت المحادثة محلولة", en: "Marked solved" } : { ar: "أُعيد فتح المحادثة", en: "Reopened" }))
  }

  const assign = async (mine: boolean) => {
    const res = await run({ op: mine ? "assign" : "unassign", id: t.id })
    if (!res) return
    onChange({ ...t, assignee: mine ? me : undefined })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex flex-wrap items-center gap-2 border-b px-2 py-2 md:px-4">
        <Button variant="ghost" size="icon" className="size-11 rounded-full lg:hidden" onClick={onBack} aria-label={tr({ ar: "رجوع", en: "Back" })}><Back className="size-5" /></Button>
        <UserAvatar name={tr(t.org ?? t.name)} className="size-10" tone={t.party === "person" ? "sand" : "muted"} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-2 truncate font-semibold">{tr(t.subject)} <StateBadge tone={STATUS_TONE[t.status]}>{tr(SUPPORT_STATUS[t.status])}</StateBadge></span>
          <span className="truncate text-xs text-muted-foreground">
            {who}{t.org && ` · ${tr(t.org)}`} · {tr(SUPPORT_PARTY[t.party])} · {tr(SUPPORT_PRODUCT[t.product])} · <span dir="ltr">{t.email}</span>
          </span>
        </div>
        {canAct && (
          <div className="flex items-center gap-1">
            {t.assignee === me ? (
              <Button variant="ghost" className="h-11 rounded-full px-3" disabled={busy} onClick={() => assign(false)}><UserMinus className="size-4" /> {tr({ ar: "إلغاء الإسناد", en: "Unassign" })}</Button>
            ) : (
              <Button variant="outline" className="h-11 rounded-full px-3" disabled={busy} onClick={() => assign(true)}><UserCheck className="size-4" /> {tr({ ar: "أسندها لي", en: "Assign to me" })}</Button>
            )}
            {t.status === "solved" ? (
              <Button variant="outline" className="h-11 rounded-full px-3" disabled={busy} onClick={() => setStatus("reopen")}><RotateCcw className="size-4" /> {tr({ ar: "إعادة فتح", en: "Reopen" })}</Button>
            ) : (
              <Button className="h-11 rounded-full px-3" disabled={busy} onClick={() => setStatus("solve")}><CheckCheck className="size-4" /> {tr({ ar: "تم الحل", en: "Mark solved" })}</Button>
            )}
          </div>
        )}
      </header>

      <MessageScrollerProvider defaultScrollPosition="end" autoScroll>
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport className="px-3 md:px-6">
            <MessageScrollerContent className="gap-3 py-5">
              {t.messages.map((m) => {
                const mine = m.from !== "user"
                return (
                  <MessageScrollerItem key={m.id} messageId={m.id}>
                    <Message align={mine ? "end" : "start"}>
                      {!mine && <MessageAvatar><UserAvatar name={who} className="size-8" /></MessageAvatar>}
                      <MessageContent>
                        {m.from === "note" && <MessageHeader className="gap-1.5"><NotebookPen className="size-3.5" /> {tr({ ar: "ملاحظة داخلية، لا يراها", en: "Internal note, not shown to" })} {who}</MessageHeader>}
                        <Bubble variant={m.from === "user" ? "secondary" : m.from === "note" ? "outline" : "default"} align={mine ? "end" : "start"}>
                          <BubbleContent className={cn("rounded-2xl px-3.5 py-2.5 text-[0.95rem]", m.from === "note" && "border-dashed border-border")}>{tr(m.text)}</BubbleContent>
                        </Bubble>
                        <MessageFooter className="tabular">{when(lang, m.at)}{mine && m.by ? ` · ${staffName(m.by, me, tr)}` : ""}</MessageFooter>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                )
              })}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      {canAct ? (
        <form className="border-t p-2.5 md:p-3" onSubmit={(e) => { e.preventDefault(); void send() }}>
          <InputGroup className={cn("items-end rounded-[1.375rem]", note ? "bg-secondary dark:bg-secondary-soft" : "bg-card")}>
            <InputGroupAddon align="inline-start" className="gap-0.5 pb-0.5">
              <DropdownMenu>
                <DropdownMenuTrigger render={<InputGroupButton size="icon-sm" className="size-11 rounded-full" aria-label={tr({ ar: "الردود المحفوظة", en: "Saved replies" })} />}>
                  <MessageSquareText />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{tr({ ar: "الردود المحفوظة", en: "Saved replies" })}</DropdownMenuLabel>
                    {SAVED_REPLIES.map((r) => (
                      <DropdownMenuItem key={r.id} className="min-h-11 flex-col items-start gap-0.5" onClick={() => { setNote(false); setText(tr(r.body)) }}>
                        <span className="font-medium">{tr(r.title)}</span>
                        <span className="line-clamp-1 text-xs text-muted-foreground">{tr(r.body)}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <InputGroupButton size="icon-sm" className="size-11 rounded-full" aria-pressed={note} aria-label={tr({ ar: "ملاحظة داخلية", en: "Internal note" })} onClick={() => setNote((n) => !n)}>
                <NotebookPen />
              </InputGroupButton>
            </InputGroupAddon>
            <InputGroupTextarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send() } }}
              placeholder={note ? tr({ ar: "ملاحظة للفريق، لا يراها المستخدم", en: "A note for the team, the user never sees it" }) : tr({ ar: `اكتب رداً إلى ${who}`, en: `Write a reply to ${who}` })}
              rows={1}
              maxLength={2000}
              enterKeyHint="send"
              className="max-h-32 min-h-11 py-3 text-base leading-snug md:text-sm"
              aria-label={note ? tr({ ar: "ملاحظة داخلية", en: "Internal note" }) : tr({ ar: "الرد", en: "Reply" })}
            />
            <InputGroupAddon align="inline-end" className="pb-0.5">
              <InputGroupButton type="submit" variant="default" size="icon-sm" className="size-11 rounded-full" disabled={!text.trim() || busy} aria-label={note ? tr({ ar: "حفظ الملاحظة", en: "Save note" }) : tr({ ar: "إرسال", en: "Send" })}>
                <SendHorizontal className="rtl:rotate-180" />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      ) : (
        <p className="border-t p-4 text-center text-sm text-muted-foreground">{tr({ ar: "للاطلاع فقط. الرد يتولاه فريق الدعم.", en: "Read only. Replies are handled by the support team." })}</p>
      )}
    </div>
  )
}

/** Two panes on desktop, two screens on phones. Opening a conversation is written to the audit log. */
export function SupportInbox({ initial, me, canAct, start }: { initial: SupportThread[]; me: string; canAct: boolean; start?: string }) {
  const tr = useT()
  const log = useViewLog()
  const [threads, setThreads] = React.useState(initial)
  const [active, setActive] = React.useState<string | null>(start && initial.some((t) => t.id === start) ? start : (initial.find((t) => t.status === "open")?.id ?? initial[0]?.id ?? null))
  const [mobileThread, setMobileThread] = React.useState(!!start)
  const current = threads.find((t) => t.id === active) ?? null

  React.useEffect(() => {
    if (active) log(`thread:${active}`)
  }, [active, log])

  const pick = (id: string) => {
    setActive(id)
    setMobileThread(true)
    window.history.replaceState(null, "", `/support?t=${id}`)
  }

  return (
    <div className="flex h-[calc(100dvh-14rem)] min-h-[30rem] overflow-hidden rounded-3xl border bg-background lg:h-[calc(100dvh-12rem)]">
      <div className={cn("h-full w-full shrink-0 border-e lg:block lg:w-80 xl:w-96", mobileThread ? "hidden" : "block")}>
        <ThreadList threads={threads} active={current?.id ?? null} me={me} onPick={pick} />
      </div>
      <div className={cn("h-full min-w-0 flex-1 lg:block", mobileThread ? "block" : "hidden")}>
        {current ? (
          <Thread key={current.id} t={current} me={me} canAct={canAct} onBack={() => setMobileThread(false)} onChange={(next) => setThreads((l) => l.map((x) => (x.id === next.id ? next : x)))} />
        ) : (
          <p className="p-8 text-muted-foreground">{tr({ ar: "اختر محادثة", en: "Choose a conversation" })}</p>
        )}
      </div>
    </div>
  )
}

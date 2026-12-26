"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "@/lib/toast"
import { Check, ChevronLeft, ChevronRight, FileText, MapPin, MessagesSquare, Paperclip, RotateCcw, SendHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { Message, MessageAvatar, MessageContent, MessageFooter } from "@/components/ui/message"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Marker, MarkerContent } from "@/components/ui/marker"
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from "@/components/ui/attachment"
import { UserAvatar } from "@/components/shell/user-avatar"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { BucketEmpty, LifecycleTabs, type Bucket } from "@/components/portal/lifecycle-tabs"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { CompanyMark } from "@/components/jobs/job-row"
import { SetCrumb } from "@/components/shell/crumbs"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { useMyApplications, writeShared } from "@/lib/store"
import { ago, APP_STAGES, CITIES, companyById, WORK_TYPES, CONTACTS, CONVERSATIONS, jobById, STAGE_ORDER, type Application, type AppStage, type ChatMessage, type Conversation } from "@/lib/data"
import { sarRange, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

function bucketOf(stage: AppStage): Bucket {
  if (stage === "draft") return "drafts"
  if (["hired", "rejected", "withdrawn"].includes(stage)) return "ended"
  return "active"
}

/** One plain line on what happens next: the latest note from the company, or what the stage means. */
function whatNext(a: Application): Txt {
  const note = [...a.history].reverse().find((h) => h.note)?.note
  if (note && a.history.at(-1)?.stage === a.stage) return note
  const lines: Record<AppStage, Txt> = {
    draft: { ar: "لم يُرسل بعد. أكمله من صفحة الوظيفة.", en: "Not sent yet. Finish it from the job page." },
    submitted: { ar: "وصل طلبك، وتراه الشركة حين تبدأ المراجعة.", en: "Your application arrived; the company sees it when review starts." },
    review: { ar: "تراجع الشركة طلبك الآن. لا شيء مطلوب منك.", en: "The company is reviewing it now. Nothing needed from you." },
    shortlisted: { ar: "أنت في القائمة المختصرة. انتظر موعد المقابلة.", en: "You're shortlisted. Watch for an interview time." },
    interview: { ar: "موعد المقابلة في صفحة الطلب.", en: "The interview time is on the application page." },
    hired: { ar: "حصلت على العرض. تفاصيله في صفحة الطلب.", en: "You got the offer. Details are on the application page." },
    rejected: { ar: "لم يُختر طلبك هذه المرة. السبب في صفحة الطلب.", en: "Not selected this time. The reason is on the application page." },
    withdrawn: { ar: "سحبت هذا الطلب.", en: "You withdrew this application." },
  }
  return lines[a.stage]
}

export function ApplicationsList() {
  const account = useAccount()
  const apps = useMyApplications(account?.email)
  const tr = useT()
  const lang = useLang()
  const [bucket, setBucket] = React.useState<Bucket>("active")
  const shown = apps.filter((a) => bucketOf(a.stage) === bucket)
  const Go = lang === "ar" ? ChevronLeft : ChevronRight

  return (
    <div className="flex flex-col gap-5">
      <LifecycleTabs value={bucket} onChange={setBucket} />
      {apps.length === 0 ? (
        // A new account: nothing sent yet, so say how it starts instead of an empty tab.
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed px-6 py-14 text-center">
          <h2 className="text-xl font-semibold">{tr({ ar: "لم تقدّم على وظيفة بعد", en: "You haven't applied for a job yet" })}</h2>
          <p className="max-w-md leading-relaxed text-muted-foreground">{tr({ ar: "قدّم على وظيفة واحدة، وتتابع هنا كل مرحلة بتاريخها: المراجعة، والقائمة المختصرة، والمقابلة، والقرار مع سببه.", en: "Apply for one job, and you'll follow every stage here with its date: review, shortlist, interview, and the decision with its reason." })}</p>
          <Button render={<Link href="/me/jobs" />} className="h-11 rounded-full px-6">{tr({ ar: "استكشف الوظائف", en: "Explore jobs" })}</Button>
        </div>
      ) : shown.length === 0 ? (
        <BucketEmpty bucket={bucket} what={{ ar: "طلبات", en: "applications" }} />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((a) => {
            const job = jobById(a.job)!
            const c = companyById(job.company)
            const step = STAGE_ORDER.indexOf(a.stage)
            return (
              <li key={a.id}>
                <Link href={a.stage === "draft" ? `/me/jobs/${a.job}` : `/me/applications/${a.id}`} className="flex items-center gap-4 rounded-3xl border bg-card p-4 transition-colors hover:border-stone md:p-5">
                  <CompanyMark name={tr(c.name)} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{tr(job.title)}</span>
                      <StateBadge tone={toneOf(a.stage)}>{tr(APP_STAGES[a.stage])}</StateBadge>
                    </div>
                    <span className="text-sm text-muted-foreground">{tr(c.name)} · {tr(ago(a.days))}</span>
                    <span className="text-sm leading-snug">{tr(whatNext(a))}</span>
                    {step >= 0 && (
                      <div className="flex items-center gap-3 pt-1">
                        <div className="flex flex-1 gap-1" aria-hidden>
                          {STAGE_ORDER.map((s, i) => <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-foreground" : "bg-muted")} />)}
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground tabular">{lang === "ar" ? `المرحلة ${step + 1} من ${STAGE_ORDER.length}` : `Stage ${step + 1} of ${STAGE_ORDER.length}`}</span>
                      </div>
                    )}
                  </div>
                  {a.stage === "draft" ? <span className="text-sm font-medium">{tr({ ar: "متابعة", en: "Continue" })}</span> : <Go className="size-5 text-muted-foreground" />}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/** The company conversation that belongs to each job, where one exists. */
const THREAD_FOR_JOB: Record<string, string> = { j101: "m1", j102: "m3" }

type Sent = ChatMessage & { id: string }

function clock() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
}

/**
 * The conversation with the company, on the application page. Seeded from the
 * messages screen's conversation for this job; what the person sends is kept
 * with their account.
 */
function ApplicationThread({ app, company, contact }: { app: Application; company: Txt; contact: { name: Txt; role: Txt } }) {
  const tr = useT()
  const account = useAccount()
  const [text, setText] = React.useState("")
  const [typing, setTyping] = React.useState(false)
  const end = React.useRef<HTMLDivElement>(null)
  const convo: Conversation | undefined = CONVERSATIONS.find((c) => c.id === THREAD_FOR_JOB[app.job])
  const sent = (((account?.answers?.threads as Record<string, Sent[]> | undefined) ?? {})[app.id]) ?? []
  const ended = ["rejected", "withdrawn", "hired"].includes(app.stage)
  const seed: Sent[] = convo
    ? convo.messages.map((m, i) => ({ ...m, id: `${convo.id}-${i}` }))
    : [{ id: "open", from: "system", text: { ar: `فُتحت المحادثة مع ${company.ar} عند تقديمك`, en: `Conversation with ${company.en} opened when you applied` }, time: "" }]
  const messages = [...seed, ...sent]
  const name = convo ? tr(convo.with) : tr(contact.name)

  const keep = (m: Sent) => updateAccount((a) => {
    const all = (a.answers.threads as Record<string, Sent[]> | undefined) ?? {}
    return { answers: { ...a.answers, threads: { ...all, [app.id]: [...(all[app.id] ?? []), m] } } }
  })

  const send = (body: string, attachment?: Sent["attachment"]) => {
    if (!body.trim() && !attachment) return
    keep({ id: `s${Date.now()}`, from: "me", text: { ar: body, en: body }, time: clock(), attachment })
    setText("")
    setTimeout(() => setTyping(true), 700)
    setTimeout(() => {
      setTyping(false)
      keep({ id: `r${Date.now()}`, from: "them", text: { ar: "شكراً، وصلت رسالتك وسنعود إليك قريباً.", en: "Thank you, we got your message and will get back to you soon." }, time: clock() })
    }, 2600)
  }

  // Follow the newest message inside the thread only (never scroll the page). The first time is instant; new messages glide.
  const thread = React.useRef<HTMLDivElement>(null)
  const seen = React.useRef(false)
  React.useEffect(() => {
    const el = thread.current
    if (!el) return
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ top: el.scrollHeight, behavior: seen.current && !reduce ? "smooth" : "auto" })
    seen.current = true
  }, [sent.length, typing])

  return (
    <section id="thread" aria-labelledby="thread-title" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="thread-title" className="text-lg font-semibold">{tr({ ar: "المحادثة مع الشركة", en: "Conversation with the company" })}</h2>
        {convo && <Link href={`/me/messages?c=${convo.id}`} className="flex min-h-10 items-center text-sm text-muted-foreground hover:text-foreground">{tr({ ar: "فتح في الرسائل", en: "Open in messages" })}</Link>}
      </div>
      <div className="flex flex-col overflow-hidden rounded-3xl border bg-card">
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <UserAvatar name={name} className="size-10" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{name}</span>
            <span className="truncate text-xs text-muted-foreground">{convo ? tr(convo.role) : tr(contact.role)}</span>
          </span>
        </div>
        <div ref={thread} className="flex max-h-[26rem] flex-col gap-3 overflow-y-auto overscroll-contain px-3 py-4 md:px-5">
          {messages.map((m) =>
            m.from === "system" ? (
              <Marker key={m.id} className="justify-center text-xs"><MarkerContent>{tr(m.text)}</MarkerContent></Marker>
            ) : (
              <Message key={m.id} align={m.from === "me" ? "end" : "start"}>
                {m.from === "them" && <MessageAvatar><UserAvatar name={name} className="size-8" /></MessageAvatar>}
                <MessageContent>
                  {m.attachment && (
                    <Attachment className={cn("max-w-72 bg-background", m.from === "me" && "self-end")}>
                      <AttachmentMedia><FileText /></AttachmentMedia>
                      <AttachmentContent>
                        <AttachmentTitle dir="ltr">{m.attachment.name}</AttachmentTitle>
                        <AttachmentDescription>{m.attachment.size}</AttachmentDescription>
                      </AttachmentContent>
                    </Attachment>
                  )}
                  {tr(m.text) && (
                    <Bubble variant={m.from === "me" ? "default" : "secondary"} align={m.from === "me" ? "end" : "start"}>
                      <BubbleContent className="rounded-2xl px-3.5 py-2.5 text-[0.95rem]">{tr(m.text)}</BubbleContent>
                    </Bubble>
                  )}
                  {m.time && <MessageFooter className="tabular">{m.time}</MessageFooter>}
                </MessageContent>
              </Message>
            ),
          )}
          {typing && <span className="px-11 text-sm text-muted-foreground">{tr({ ar: `${name} يكتب…`, en: `${name} is typing…` })}</span>}
          <div ref={end} />
        </div>
        {ended ? (
          <p className="border-t px-5 py-3.5 text-sm text-muted-foreground">{tr({ ar: "أُغلقت المحادثة مع انتهاء الطلب. تبقى الرسائل هنا للرجوع إليها.", en: "The conversation closed when the application ended. The messages stay here for reference." })}</p>
        ) : (
          <form className="border-t p-2.5 md:p-3" onSubmit={(e) => { e.preventDefault(); send(text) }}>
            {/* One compact line: attach, the message (grows with what you write, up to 8rem), send. */}
            <InputGroup className="items-end rounded-[1.375rem] bg-background">
              <InputGroupAddon align="inline-start" className="pb-1">
                <InputGroupButton size="icon-sm" className="size-9 rounded-full" aria-label={tr({ ar: "إرفاق ملف", en: "Attach a file" })} onClick={() => send("", { name: "portfolio-2026.pdf", size: "860 KB" })}><Paperclip /></InputGroupButton>
              </InputGroupAddon>
              <InputGroupTextarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text) } }}
                placeholder={tr({ ar: "اكتب رسالة للشركة", en: "Write to the company" })}
                rows={1}
                enterKeyHint="send"
                className="max-h-32 min-h-10 py-2.5 text-base leading-snug md:text-sm"
                aria-label={tr({ ar: "الرسالة", en: "Message" })}
              />
              <InputGroupAddon align="inline-end" className="pb-1">
                <InputGroupButton type="submit" variant="default" size="icon-sm" className="size-9 rounded-full" disabled={!text.trim()} aria-label={tr({ ar: "إرسال", en: "Send" })}>
                  <SendHorizontal className="rtl:rotate-180" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        )}
      </div>
    </section>
  )
}

export function ApplicationDetail({ id }: { id: string }) {
  const account = useAccount()
  const apps = useMyApplications(account?.email)
  const tr = useT()
  const lang = useLang()
  const router = useRouter()
  const [confirm, setConfirm] = React.useState(false)
  const app: Application | undefined = apps.find((a) => a.id === id)
  if (!account) return null
  if (!app) {
    return <p className="text-muted-foreground">{tr({ ar: "لم نجد هذا الطلب.", en: "We couldn't find this application." })}</p>
  }
  const job = jobById(app.job)!
  const c = companyById(job.company)
  const ended = ["hired", "rejected", "withdrawn"].includes(app.stage)
  const reached = new Map(app.history.map((h) => [h.stage, h]))
  const timeline: AppStage[] = app.stage === "rejected" || app.stage === "withdrawn" ? [...app.history.map((h) => h.stage).filter((s) => s !== app.stage), app.stage] : STAGE_ORDER

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <SetCrumb title={job.title} />
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <CompanyMark name={tr(c.name)} />
            <span className="text-muted-foreground">{tr(c.name)}</span>
          </div>
          <h1 className="text-2xl font-semibold leading-tight md:text-[1.75rem]">{tr(job.title)}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <StateBadge tone={toneOf(app.stage)}>{tr(APP_STAGES[app.stage])}</StateBadge>
            <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{tr(CITIES[job.city])}</span>
            <span>{tr(WORK_TYPES[job.type])}</span>
            <span className="font-medium text-foreground tabular">{sarRange(lang, job.salary[0], job.salary[1])}</span>
          </div>
        </header>

        <section aria-labelledby="tl" className="flex flex-col gap-4">
          <h2 id="tl" className="text-lg font-semibold">{tr({ ar: "مراحل الطلب", en: "Application stages" })}</h2>
          <ol className="relative flex flex-col">
            {timeline.map((s, i) => {
              const h = reached.get(s) ?? (s === app.stage ? { stage: s, date: { ar: "اليوم", en: "Today" } } : undefined)
              const done = !!h
              const current = s === app.stage
              const last = i === timeline.length - 1
              return (
                <li key={s} className="relative flex gap-4 pb-7 last:pb-0">
                  {!last && <span className={cn("absolute start-[0.6875rem] top-7 h-[calc(100%-1.5rem)] w-0.5", done && reached.has(timeline[i + 1]) ? "bg-foreground" : "bg-border")} aria-hidden />}
                  <span className={cn("relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2", current ? "border-foreground bg-foreground" : done ? "border-foreground bg-foreground text-background" : "border-border bg-background")}>
                    {current ? <span className="size-2 rounded-full bg-background" /> : done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                  </span>
                  <div className={cn("flex flex-col gap-1", !done && "text-muted-foreground")}>
                    <span className="font-medium">{tr(APP_STAGES[s])}</span>
                    {h && <span className="text-sm text-muted-foreground">{tr(h.date)}</span>}
                    {"note" in (h ?? {}) && (h as { note?: { ar: string; en: string } }).note && <p className="mt-1 max-w-lg rounded-2xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed text-foreground">{tr((h as { note: { ar: string; en: string } }).note)}</p>}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        {app.stage !== "draft" && <ApplicationThread app={app} company={c.name} contact={job.company === "khebra" ? CONTACTS.recruiterKhebra : job.company === "namaa" ? CONTACTS.recruiterNamaa : { name: { ar: "فريق التوظيف", en: "Hiring team" }, role: c.name }} />}
      </div>

      <aside className="flex flex-col gap-3 lg:sticky lg:top-24 lg:self-start">
        <div className="flex flex-col gap-2 rounded-3xl border bg-card p-5">
          <div className="mb-3 flex flex-col gap-1 border-b pb-4">
            <span className="text-xs text-muted-foreground">{ended ? tr({ ar: "النتيجة", en: "Outcome" }) : tr({ ar: "الخطوة التالية", en: "What's next" })}</span>
            <p className="text-sm leading-relaxed">{tr(whatNext(app))}</p>
          </div>
          <Button render={<a href="#thread" />} className="h-11 rounded-full"><MessagesSquare className="size-4" /> {tr({ ar: "راسل الشركة", en: "Message the company" })}</Button>
          <Button render={<Link href={`/me/jobs/${job.id}`} />} variant="outline" className="h-11 rounded-full">{tr({ ar: "عرض الوظيفة", en: "View the job" })}</Button>
          {app.stage === "rejected" && (
            <Button variant="outline" className="h-11 rounded-full" onClick={() => toast(tr({ ar: "يمكنك التقديم مجدداً بعد 90 يوماً. سنذكّرك.", en: "You can apply again after 90 days. We'll remind you." }))}>
              <RotateCcw className="size-4" /> {tr({ ar: "التقديم مجدداً", en: "Apply again" })}
            </Button>
          )}
          {!ended && (
            <Button variant="ghost" className="h-11 rounded-full text-destructive hover:text-destructive" onClick={() => setConfirm(true)}>{tr({ ar: "سحب الطلب", en: "Withdraw application" })}</Button>
          )}
        </div>
        <p className="px-2 text-xs leading-relaxed text-muted-foreground">{tr({ ar: "ترى الشركة ملفك وسيرتك فقط، ولا ترى قيمتك السوقية.", en: "The company sees your profile and CV only, never your market value." })}</p>
      </aside>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tr({ ar: "سحب الطلب؟", en: "Withdraw this application?" })}</AlertDialogTitle>
            <AlertDialogDescription>{tr({ ar: `سيتوقف ${c.name.ar} عن مراجعة طلبك. يمكنك التقديم مرة أخرى لاحقاً إن بقيت الوظيفة متاحة.`, en: `${c.name.en} will stop reviewing your application. You can apply again later if the job is still open.` })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr({ ar: "إلغاء", en: "Cancel" })}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                writeShared((s) => ({ ...s, withdrawn: [...s.withdrawn, app.id] }))
                toast(tr({ ar: "سُحب الطلب", en: "Application withdrawn" }))
                router.push("/me/applications")
              }}
            >
              {tr({ ar: "سحب الطلب", en: "Withdraw" })}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

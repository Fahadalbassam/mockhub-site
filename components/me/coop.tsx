"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, Award, CalendarPlus, Download, MessagesSquare, PenLine, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { UserAvatar } from "@/components/shell/user-avatar"
import { Panel } from "@/components/me/panel"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { APP_STAGES, companyById, CONTACTS, COOP, exampleFor, LOG_STATES, universityById, type LogState } from "@/lib/data"
import { universityOpenings } from "@/lib/data/student"
import { useMyApplications } from "@/lib/store"
import { PAST_TRAINING } from "@/lib/data/student"
import { num, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Log = { week: number; state: LogState; hours: number; summary: Txt }
type Meeting = { id: string; kind: Txt; when: Txt; state: "requested" | "scheduled" | "done" | "cancelled" }
type Stored = { logs?: Log[]; meetings?: Meeting[] }

const MEETING_STATE: Record<Meeting["state"], Txt> = {
  requested: { ar: "بانتظار التأكيد", en: "Awaiting confirmation" },
  scheduled: { ar: "محدد", en: "Scheduled" },
  done: { ar: "تم", en: "Done" },
  cancelled: { ar: "أُلغي", en: "Cancelled" },
}

/** A printable certificate the person keeps (opens in the browser; print or save as PDF). */
function downloadCertificate(lang: Lang, c: { name: string; university: string; provider: string; title: string; period: string; hours: number; evaluation: string; number: string; issued: string }) {
  const ar = lang === "ar"
  const rows = ar
    ? [["المتدرب", c.name], ["الجامعة", c.university], ["جهة التدريب", c.provider], ["الفترة", c.period], ["الساعات المعتمدة", String(c.hours)], ["التقييم", c.evaluation], ["رقم الشهادة", c.number], ["تاريخ الإصدار", c.issued]]
    : [["Trainee", c.name], ["University", c.university], ["Training provider", c.provider], ["Period", c.period], ["Approved hours", String(c.hours)], ["Evaluation", c.evaluation], ["Certificate number", c.number], ["Issued", c.issued]]
  const esc = (v: string) => v.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!)
  const html = `<!doctype html><html lang="${lang}" dir="${ar ? "rtl" : "ltr"}"><head><meta charset="utf-8"><title>${esc(c.title)} · ${esc(c.number)}</title>
<style>body{font-family:"IBM Plex Sans Arabic","IBM Plex Sans",system-ui,sans-serif;background:#FAFAF8;color:#1F1D1A;margin:0;padding:48px}main{max-width:760px;margin:auto;background:#FFFFFF;border:1px solid #E5E3DE;border-radius:24px;padding:48px}h1{font-weight:600;font-size:28px;margin:0 0 8px}p{color:#4A463F;line-height:1.7}table{width:100%;border-collapse:collapse;margin-top:24px}td{padding:10px 0;border-bottom:1px solid #E5E3DE}td:first-child{color:#8C877D;width:40%}footer{margin-top:32px;font-size:13px;color:#4A463F}@media print{body{background:#fff;padding:0}main{border:0}}</style></head>
<body><main><h1>${esc(c.title)}</h1><p>${ar ? `تشهد ${esc(c.university)} بأن المتدرب أتم التدريب لدى ${esc(c.provider)} واعتُمدت ساعاته من المشرف الأكاديمي ومشرف جهة التدريب.` : `${esc(c.university)} certifies that the trainee completed training at ${esc(c.provider)}, with hours approved by the academic and workplace supervisors.`}</p>
<table>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}</table>
<footer>${ar ? "صدرت عبر وظائف موك هب. يمكن التحقق من رقم الشهادة لدى مكتب التدريب التعاوني في الجامعة." : "Issued through MockHub Jobs. The certificate number can be checked with the university's co-op office."}</footer></main></body></html>`
  const a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }))
  a.download = `certificate-${c.number}.html`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function CoopFile() {
  const tr = useT()
  const lang = useLang()
  const router = useRouter()
  const params = useSearchParams()
  const account = useAccount()
  const stored = (account?.answers?.coop ?? {}) as Stored
  const logs: Log[] = stored.logs ?? COOP.logs
  const meetings: Meeting[] = stored.meetings ?? COOP.meetings
  const [editing, setEditing] = React.useState<Log | null>(null)
  const [text, setText] = React.useState("")
  const [hours, setHours] = React.useState("40")
  const [meetOpen, setMeetOpen] = React.useState(false)
  const [meetKind, setMeetKind] = React.useState<"visit" | "video">("video")
  const [meetNote, setMeetNote] = React.useState("")

  const open = React.useCallback((log: Log) => {
    setEditing(log)
    setText(log.state === "draft" && log.hours === 0 ? "" : tr(log.summary))
    setHours(String(log.hours || 40))
  }, [tr])

  const latest = Math.max(COOP.currentWeek, ...logs.map((l) => l.week))
  const latestLog = logs.find((l) => l.week === latest)
  // A new week can start once the latest week's log has been sent.
  const canStart = !!latestLog && latestLog.state !== "draft" && latest < COOP.weeks

  const startWeek = React.useCallback(() => {
    const week = latest + 1
    const fresh: Log = { week, state: "draft", hours: 0, summary: { ar: "لم يُكتب بعد", en: "Not written yet" } }
    updateAccount((a) => {
      const prev = ((a.answers.coop as Stored) ?? {})
      return { answers: { ...a.answers, coop: { ...prev, logs: [fresh, ...(prev.logs ?? COOP.logs)] } } }
    })
    open(fresh)
  }, [latest, open])

  React.useEffect(() => {
    if (params.get("log") === "new") {
      const due = logs.find((l) => l.state === "draft") ?? logs.find((l) => l.state === "returned")
      if (due) open(due)
      else if (canStart) startWeek()
    }
    // Only on arrival with ?log=new.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  if (!account) return null
  // A co-op file exists once a training provider has taken the student on (here: the example student
  // account). Everyone else starts at the beginning: the openings, and how the file will begin.
  if (!exampleFor(account.email)?.coop && !stored.logs) return <CoopNotStarted university={account.university} email={account.email} />
  const provider = companyById(COOP.provider)
  const uni = universityById(account.university ?? "iau")
  const approved = Math.min(COOP.hoursRequired, COOP.hoursApproved)
  const complete = approved >= COOP.hoursRequired
  const past = companyById(PAST_TRAINING.provider)
  const certificateFor = (kind: "past" | "current") =>
    downloadCertificate(lang, kind === "past"
      ? { name: account.name, university: uni ? tr(uni.name) : "", provider: tr(past.name), title: tr({ ar: "شهادة إتمام التدريب الصيفي", en: "Summer training completion certificate" }), period: tr(PAST_TRAINING.period), hours: PAST_TRAINING.hours, evaluation: tr(PAST_TRAINING.evaluation), number: PAST_TRAINING.certificate, issued: tr(PAST_TRAINING.issued) }
      : { name: account.name, university: uni ? tr(uni.name) : "", provider: tr(provider.name), title: tr({ ar: "شهادة إتمام التدريب التعاوني", en: "Co-op completion certificate" }), period: `${tr(COOP.start)} – ${tr(COOP.end)}`, hours: approved, evaluation: "", number: `IAU-CO-2027-${String(approved).padStart(5, "0")}`, issued: tr(COOP.end) })
  const ordered = [...logs].sort((a, b) => Number(b.state === "draft" || b.state === "returned") - Number(a.state === "draft" || a.state === "returned") || b.week - a.week)
  const save = (patch: Stored) => updateAccount((a) => ({ answers: { ...a.answers, coop: { ...((a.answers.coop as Stored) ?? {}), ...patch } } }))

  const writeLog = (state: LogState) => {
    if (!editing) return
    const base = logs.some((l) => l.week === editing.week) ? logs : [editing, ...logs]
    const next = base.map((l) => (l.week === editing.week ? { ...l, state, hours: Number(hours) || 0, summary: { ar: text, en: text } } : l))
    save({ logs: next })
    toast(state === "submitted" ? tr({ ar: `أُرسل سجل الأسبوع ${editing.week} إلى مشرفك`, en: `Week ${editing.week} log sent to your supervisor` }) : tr({ ar: "حُفظت المسودة", en: "Draft saved" }))
    setEditing(null)
    if (params.get("log")) router.replace("/me/coop")
  }

  const card = (title: string, c: { name: Txt; role: Txt }) => (
    <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
      <UserAvatar name={tr(c.name)} className="size-11" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs text-muted-foreground">{title}</span>
        <span className="truncate font-medium">{tr(c.name)}</span>
        <span className="truncate text-sm text-muted-foreground">{tr(c.role)}</span>
      </div>
      <Button render={<Link href="/me/messages?c=m4" />} variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "مراسلة", en: "Message" })}><MessagesSquare className="size-4" /></Button>
    </div>
  )

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-4 rounded-3xl border bg-card p-5 md:grid-cols-[1.2fr_1fr] md:p-6">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">{tr({ ar: "جهة التدريب", en: "Training provider" })}</span>
          <span className="text-xl font-semibold">{tr(provider.name)}</span>
          <span className="text-muted-foreground">{tr(COOP.start)} – {tr(COOP.end)} · {uni ? tr(uni.short) : ""}</span>
          <span className="text-sm text-muted-foreground">{lang === "ar" ? `الأسبوع ${latest} من ${COOP.weeks}` : `Week ${latest} of ${COOP.weeks}`}</span>
        </div>
        <div className="flex flex-col justify-center gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm text-muted-foreground">{tr({ ar: "الساعات المعتمدة", en: "Approved hours" })}</span>
            <span className="font-semibold tabular">{lang === "ar" ? `${num(lang, approved)} من ${num(lang, COOP.hoursRequired)}` : `${num(lang, approved)} of ${num(lang, COOP.hoursRequired)}`}</span>
          </div>
          <Progress value={(approved / COOP.hoursRequired) * 100} className="h-2" aria-label={tr({ ar: "الساعات المعتمدة", en: "Approved hours" })} />
          <span className="text-sm text-muted-foreground">{tr({ ar: "تحتاج نحو 40 ساعة أسبوعياً لتنهي في الموعد.", en: "About 40 hours a week keeps you on time." })}</span>
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        {card(tr({ ar: "المشرف الأكاديمي", en: "Academic supervisor" }), CONTACTS.academicSupervisor)}
        {card(tr({ ar: "مشرف جهة التدريب", en: "Workplace supervisor" }), CONTACTS.workplaceSupervisor)}
      </div>

      <Section
        title={tr({ ar: "السجل الأسبوعي", en: "Weekly log" })}
        action={canStart ? <Button variant="ghost" className="h-10 rounded-full px-3" onClick={startWeek}><Plus className="size-4" /> {lang === "ar" ? `سجل الأسبوع ${latest + 1}` : `Week ${latest + 1} log`}</Button> : undefined}
      >
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {ordered.map((l) => {
            const action = l.state === "draft" || l.state === "returned"
            return (
              <li key={l.week} className={cn("flex flex-col gap-3 p-4 md:flex-row md:items-center md:px-5", action ? "md:py-5" : "md:py-4")}>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{lang === "ar" ? `الأسبوع ${l.week}` : `Week ${l.week}`}</span>
                    <StateBadge tone={toneOf(l.state)}>{tr(LOG_STATES[l.state])}</StateBadge>
                    {l.hours > 0 && <span className="text-sm text-muted-foreground tabular">{lang === "ar" ? `${l.hours} ساعة` : `${l.hours} hours`}</span>}
                  </div>
                  <span className="text-sm leading-relaxed text-muted-foreground">{tr(l.summary)}</span>
                </div>
                {action && (
                  <Button className="h-10 rounded-full px-5" onClick={() => open(l)}>
                    <PenLine className="size-4" /> {l.state === "returned" ? tr({ ar: "عدّل وأعد الإرسال", en: "Fix and resubmit" }) : l.hours ? tr({ ar: "متابعة", en: "Continue" }) : tr({ ar: "اكتب السجل", en: "Write the log" })}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={tr({ ar: "المواعيد والزيارات", en: "Meetings and visits" })} action={<Button variant="ghost" className="h-10 rounded-full px-3" onClick={() => setMeetOpen(true)}><CalendarPlus className="size-4" /> {tr({ ar: "طلب موعد", en: "Request a meeting" })}</Button>}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {meetings.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <span className="flex flex-col"><span className="font-medium">{tr(m.kind)}</span><span className="text-sm text-muted-foreground">{tr(m.when)}</span></span>
                <StateBadge tone={toneOf(m.state)}>{tr(MEETING_STATE[m.state])}</StateBadge>
              </li>
            ))}
          </ul>
        </Section>
        <Section title={tr({ ar: "الملف والشهادة", en: "File and certificate" })}>
          <div className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
            <Button variant="outline" className="h-11 rounded-full" onClick={() => toast(tr({ ar: "جُهّز ملف التدريب للتنزيل", en: "Your co-op file is ready to download" }))}><Download className="size-4" /> {tr({ ar: "تنزيل ملف التدريب", en: "Download co-op file" })}</Button>
            <Button className="h-11 rounded-full" disabled={!complete} onClick={() => complete && certificateFor("current")}><Download className="size-4" /> {tr({ ar: "الشهادة الرسمية", en: "Official certificate" })}</Button>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {complete
                ? tr({ ar: "اكتملت ساعاتك واعتمدها المشرفان. شهادتك جاهزة.", en: "Your hours are complete and both supervisors approved them. Your certificate is ready." })
                : tr({ ar: `تصدر الشهادة بعد اعتماد ${COOP.hoursRequired} ساعة وتقييم المشرفين. بقي ${COOP.hoursRequired - approved} ساعة.`, en: `The certificate is issued once ${COOP.hoursRequired} hours are approved and both supervisors have given their evaluation. ${COOP.hoursRequired - approved} hours to go.` })}
            </p>
          </div>
          <div className="mt-3 flex flex-col gap-3 rounded-3xl border bg-card p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-success-soft text-success"><Award className="size-5" /></span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2 font-medium">{tr(PAST_TRAINING.title)} · {tr(past.name)} <StateBadge tone="success">{tr({ ar: "الشهادة جاهزة", en: "Certificate ready" })}</StateBadge></span>
                <span className="text-sm text-muted-foreground">{tr(PAST_TRAINING.period)} · <span className="tabular">{num(lang, PAST_TRAINING.hours)} / {num(lang, PAST_TRAINING.required)}</span> {tr({ ar: "ساعة", en: "hours" })}</span>
                <span className="text-sm text-muted-foreground">{tr({ ar: "التقييم: ", en: "Evaluation: " })}{tr(PAST_TRAINING.evaluation)} · <span dir="ltr">{PAST_TRAINING.certificate}</span></span>
              </div>
            </div>
            <Button variant="outline" className="h-11 rounded-full" onClick={() => { certificateFor("past"); toast(tr({ ar: "نُزّلت الشهادة. افتحها واطبعها أو احفظها PDF.", en: "Certificate downloaded. Open it to print or save as PDF." })) }}><Download className="size-4" /> {tr({ ar: "تنزيل الشهادة", en: "Download certificate" })}</Button>
          </div>
        </Section>
      </div>

      <Panel
        open={!!editing}
        onOpenChange={(o) => { if (!o) { setEditing(null); if (params.get("log")) router.replace("/me/coop") } }}
        title={editing ? (lang === "ar" ? `سجل الأسبوع ${editing.week}` : `Week ${editing.week} log`) : ""}
        description={editing?.state === "returned" ? tr({ ar: "أعاده مشرفك: أضف ما أنجزته بالأرقام.", en: "Your supervisor returned it: add what you achieved in numbers." }) : tr({ ar: "ما الذي عملت عليه هذا الأسبوع، وما أثره؟", en: "What did you work on this week, and what difference did it make?" })}
        footer={
          <div className="flex w-full gap-2">
            <Button variant="outline" className="h-12 flex-1 rounded-full" onClick={() => writeLog("draft")}>{tr({ ar: "حفظ كمسودة", en: "Save draft" })}</Button>
            <Button className="h-12 flex-1 rounded-full" disabled={text.trim().length < 10} onClick={() => writeLog("submitted")}>{tr({ ar: "إرسال للمشرف", en: "Send to supervisor" })}</Button>
          </div>
        }
      >
        <Field>
          <FieldLabel htmlFor="log-text">{tr({ ar: "ملخص الأسبوع", en: "Week summary" })}</FieldLabel>
          <Textarea id="log-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
          <FieldDescription>{tr({ ar: "مثال: «بنيت تقرير المؤشرات ووفّر 6 ساعات أسبوعياً».", en: "For example: \"Built the KPI report; it saves 6 hours a week.\"" })}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="log-hours">{tr({ ar: "الساعات", en: "Hours" })}</FieldLabel>
          <Input id="log-hours" inputMode="numeric" value={hours} onChange={(e) => setHours(e.target.value.replace(/\D/g, ""))} className="h-11 w-28" />
        </Field>
      </Panel>

      <Panel
        open={meetOpen}
        onOpenChange={setMeetOpen}
        title={tr({ ar: "طلب موعد مع المشرف", en: "Request a meeting with your supervisor" })}
        footer={
          <Button
            className="h-12 rounded-full"
            onClick={() => {
              const m: Meeting = { id: `r${meetings.length + 1}`, kind: meetKind === "visit" ? { ar: "زيارة ميدانية", en: "Field visit" } : { ar: "اجتماع مرئي", en: "Video meeting" }, when: { ar: "بانتظار اقتراح المشرف", en: "Waiting for the supervisor's suggestion" }, state: "requested" }
              save({ meetings: [m, ...meetings] })
              setMeetOpen(false)
              setMeetNote("")
              toast(tr({ ar: "أُرسل الطلب إلى د. أحمد البوعينين", en: "Request sent to Dr. Ahmed Albuainain" }))
            }}
          >
            {tr({ ar: "إرسال الطلب", en: "Send request" })}
          </Button>
        }
      >
        <div role="radiogroup" className="grid grid-cols-2 gap-2">
          {(["video", "visit"] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={meetKind === k} onClick={() => setMeetKind(k)} className={cn("min-h-12 rounded-xl border px-3 text-sm", meetKind === k ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
              {k === "video" ? tr({ ar: "اجتماع مرئي", en: "Video meeting" }) : tr({ ar: "زيارة ميدانية", en: "Field visit" })}
            </button>
          ))}
        </div>
        <Field>
          <FieldLabel htmlFor="meet-note">{tr({ ar: "عمّ تريد التحدث؟", en: "What would you like to discuss?" })}</FieldLabel>
          <Textarea id="meet-note" rows={3} value={meetNote} onChange={(e) => setMeetNote(e.target.value)} />
        </Field>
      </Panel>
    </div>
  )
}

/** Before co-op starts: what happens, and the co-op openings shared with the student's university, each with where its application stands. */
function CoopNotStarted({ university, email }: { university?: string; email: string }) {
  const tr = useT()
  const lang = useLang()
  const apps = useMyApplications(email)
  const openings = universityOpenings(university)
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3 rounded-3xl border bg-card p-6">
        <h2 className="text-xl font-semibold">{tr({ ar: "لم يبدأ تدريبك التعاوني بعد", en: "Your co-op hasn't started yet" })}</h2>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          {tr({ ar: "قدّم على فرص التدريب التعاوني أدناه. حين تقبلك جهة التدريب وتعتمد جامعتك، يبدأ ملفك هنا: السجل الأسبوعي، والساعات المعتمدة، والزيارات مع مشرفك، والشهادة في النهاية.", en: "Apply to the co-op openings below. Once a training provider takes you on and your university approves it, your file starts here: weekly logs, approved hours, visits with your supervisor, and the certificate at the end." })}
        </p>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{tr({ ar: "فرص التدريب المتاحة لجامعتك", en: "Co-op openings for your university" })}</h2>
        {openings.length === 0 ? (
          <p className="text-muted-foreground">{tr({ ar: "لا فرص مفتوحة الآن. نخبرك حين تُنشر فرصة جديدة.", en: "No openings right now. We'll tell you when a new one is posted." })}</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {openings.map(({ job }) => {
              const c = companyById(job.company)
              const app = apps.find((a) => a.job === job.id && a.stage !== "draft")
              return (
                <li key={job.id}>
                  <Link href={app ? `/me/applications/${app.id}` : `/me/jobs/${job.id}`} className="flex h-full flex-col gap-1.5 rounded-2xl border bg-card p-4 transition-colors hover:border-stone">
                    <span className="font-medium">{tr(job.title)}</span>
                    <span className="text-sm text-muted-foreground">{tr(c.name)}</span>
                    <span className="mt-1 flex items-center gap-1 text-sm">{app ? tr(APP_STAGES[app.stage]) : tr({ ar: "قدّم الآن", en: "Apply now" })} {lang === "ar" ? <ArrowLeft className="size-3.5" aria-hidden /> : <ArrowRight className="size-3.5" aria-hidden />}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

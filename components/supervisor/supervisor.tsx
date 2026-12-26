"use client"

import * as React from "react"
import Link from "next/link"
import { arSA, enUS } from "date-fns/locale"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, CalendarClock, CalendarDays, CalendarPlus, Check, ClipboardCheck, ClipboardList, MessagesSquare, Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { SelectField } from "@/components/ui/select-field"
import { Field, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { Stat, StatGrid } from "@/components/portal/stat"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { WelcomeChecklist } from "@/components/portal/welcome-checklist"
import { WorkspaceStatus } from "@/components/portal/workspace-status"
import { UserAvatar } from "@/components/shell/user-avatar"
import { Panel } from "@/components/me/panel"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { companyById, personById } from "@/lib/data"
import { PENDING_LOGS, TRAINEES } from "@/lib/data/personal"
import { EVAL_DUE, type CoopVisit } from "@/lib/data"
import { num, type Txt } from "@/lib/i18n"
import { addVisits, newId, updateVisit, useCoopEvaluations, useCoopVisits, whenText } from "@/components/university/campus-store"
import { CancelVisitPanel, VISIT_KIND, VISIT_STATE } from "@/components/university/coop"
import { ActionList, type ActionItem } from "@/components/university/action-list"
import { cn } from "@/lib/utils"

const trainee = (id: string) => TRAINEES.find((t) => t.id === id)!
const MINE = new Set(TRAINEES.map((t) => t.person))
const traineeOf = (person: string) => TRAINEES.find((t) => t.person === person)

/** Visits for this supervisor's own trainees only. */
export function useMyVisits() {
  const all = useCoopVisits()
  return React.useMemo(() => all.filter((v) => MINE.has(v.person)), [all])
}

export function SupervisorHome() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const first = account?.name.split(" ").slice(0, 2).join(" ") ?? ""
  const visits = useMyVisits()
  const evaluations = useCoopEvaluations()
  const midDue = TRAINEES.filter((t) => !evaluations.some((e) => e.person === t.person && e.kind === "mid" && e.state === "submitted")).length
  const oldest = [...PENDING_LOGS].sort((a, b) => b.days - a.days)[0]
  const oldestName = oldest ? personById(trainee(oldest.trainee).person).name : undefined
  const requested = visits.filter((v) => v.state === "requested")
  const scheduled = visits.filter((v) => v.state === "scheduled").sort((a, b) => (a.at ?? 0) - (b.at ?? 0))
  const next = scheduled[0]
  const attention = TRAINEES.filter((t) => t.status === "attention").length
  const avgHours = Math.round(TRAINEES.reduce((n, t) => n + t.hours, 0) / TRAINEES.length)
  const n = (v: number) => num(lang, v)

  const actions: ActionItem[] = [
    {
      id: "logs", icon: ClipboardList, count: PENDING_LOGS.length, href: "/supervisor/logs",
      title: tr({ ar: `${n(PENDING_LOGS.length)} سجلات أسبوعية بانتظار اعتمادك`, en: `${PENDING_LOGS.length} weekly ${PENDING_LOGS.length === 1 ? "log" : "logs"} waiting for your approval` }),
      line: oldest && oldestName ? tr({ ar: `أقدمها منذ ${n(oldest.days)} أيام من ${oldestName.ar}`, en: `The oldest is ${oldest.days} days old, from ${oldestName.en}` }) : "",
      flag: oldest && oldest.days > 7 ? { label: tr({ ar: "متأخر", en: "Overdue" }), tone: "danger" } : undefined,
    },
    {
      id: "requests", icon: CalendarClock, count: requested.length, href: "/supervisor/visits",
      title: tr({ ar: `${n(requested.length)} طلبات موعد من متدربيك`, en: `${requested.length} meeting ${requested.length === 1 ? "request" : "requests"} from your trainees` }),
      line: requested[0] ? tr({ ar: `${personById(requested[0].person).name.ar}: ${requested[0].when.ar}`, en: `${personById(requested[0].person).name.en}: ${requested[0].when.en}` }) : "",
    },
    {
      id: "evals", icon: ClipboardCheck, count: midDue, href: "/supervisor/evaluations",
      title: tr({ ar: `${n(midDue)} تقييمات منتصف التدريب مستحقة`, en: `${midDue} mid-term ${midDue === 1 ? "evaluation" : "evaluations"} due` }),
      line: tr({ ar: `قبل نهاية الأسبوع ${EVAL_DUE.mid}، وتصل إلى مكتب الجامعة`, en: `By the end of week ${EVAL_DUE.mid}; they go to the university office` }),
    },
  ]

  return (
    <div className="flex flex-col gap-8">
      <WorkspaceStatus />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-2xl font-semibold leading-tight md:text-[1.75rem]">{account ? tr({ ar: `أهلاً ${first}`, en: `Welcome, ${first}` }) : "\u00a0"}</h1>
          <p className="text-muted-foreground">{tr({ ar: "متدربوك هذا الفصل، وما ينتظر اعتمادك.", en: "Your trainees this term, and what's waiting for you." })}</p>
        </div>
        <Button render={<Link href="/supervisor/visits" />} className="h-11 w-fit shrink-0 rounded-full px-5"><CalendarPlus className="size-4" aria-hidden /> {tr({ ar: "جدولة زيارة", en: "Schedule a visit" })}</Button>
      </div>
      <WelcomeChecklist />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <ActionList items={actions} title={{ ar: "ينتظر قرارك", en: "Waiting for you" }} empty={{ ar: "لا شيء ينتظرك الآن. أحسنت.", en: "Nothing is waiting for you. Nicely done." }} columns={1} />
        <NextVisit visit={next} then={scheduled[1]} />
      </div>

      <StatGrid>
        <Stat label={tr({ ar: "المتدربون", en: "Trainees" })} value={n(TRAINEES.length)} line={tr({ ar: "في 3 جهات تدريب هذا الفصل", en: "Across 3 providers this term" })} />
        <Stat label={tr({ ar: "يحتاجون متابعة", en: "Need attention" })} value={n(attention)} line={tr({ ar: "سجلاتهم متأخرة أكثر من أسبوع", en: "Their logs are more than a week late" })} />
        <Stat label={tr({ ar: "زيارات قادمة", en: "Upcoming visits" })} value={n(scheduled.length)} line={tr({ ar: "ميدانية ومرئية", en: "On site and by video" })} />
        <Stat label={tr({ ar: "متوسط الساعات المعتمدة", en: "Average approved hours" })} value={n(avgHours)} line={tr({ ar: `${n(Math.round((avgHours / 840) * 100))}% من 840 ساعة مطلوبة`, en: `${Math.round((avgHours / 840) * 100)}% of the 840 hours required` })} />
      </StatGrid>

      <Section title={tr({ ar: "طلابي المتدربون", en: "My trainees" })}>
        <ul className="grid gap-3 md:grid-cols-2">
          {[...TRAINEES].sort((a, b) => (a.status === "attention" ? -1 : 0) - (b.status === "attention" ? -1 : 0)).map((t) => {
            const p = personById(t.person)
            const pct = Math.round((t.hours / t.required) * 100)
            return (
              <li key={t.id} className={cn("flex flex-col gap-4 rounded-3xl border bg-card p-5", t.status === "attention" && "border-foreground/40")}>
                <div className="flex items-center gap-3">
                  <UserAvatar name={tr(p.name)} className="size-11" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold">{tr(p.name)}</span>
                    <span className="truncate text-sm text-muted-foreground">{tr(companyById(t.provider).name)} · {lang === "ar" ? `الأسبوع ${n(t.week)} من 28` : `Week ${t.week} of 28`}</span>
                  </span>
                  {t.status === "attention" && <StateBadge tone="danger">{tr({ ar: "يحتاج متابعة", en: "Needs attention" })}</StateBadge>}
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between gap-3 text-sm"><span className="text-muted-foreground">{tr({ ar: "الساعات المعتمدة", en: "Approved hours" })}</span><span className="tabular">{n(t.hours)} / {n(t.required)} <span className="text-muted-foreground">· {n(pct)}%</span></span></div>
                  <Progress value={pct} className="h-1.5" aria-hidden />
                </div>
                <div className="flex items-center justify-between gap-2 border-t pt-3 text-sm">
                  <span className="min-w-0"><span className="text-muted-foreground">{tr({ ar: "التالي: ", en: "Next: " })}</span>{tr(t.next)}</span>
                  <Button render={<Link href="/supervisor/messages?c=f1" />} variant="ghost" size="icon" className="size-10 shrink-0 rounded-full" aria-label={tr({ ar: `مراسلة ${p.name.ar}`, en: `Message ${p.name.en}` })}><MessagesSquare className="size-4" /></Button>
                </div>
              </li>
            )
          })}
        </ul>
      </Section>
    </div>
  )
}

/** The next scheduled visit or meeting, with where it is and who it's with. */
function NextVisit({ visit, then }: { visit?: CoopVisit; then?: CoopVisit }) {
  const tr = useT()
  const lang = useLang()
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const t = visit ? traineeOf(visit.person) : undefined
  return (
    <section aria-labelledby="next-visit" className="flex flex-col gap-4 rounded-3xl bg-paper-muted p-6">
      <h2 id="next-visit" className="flex items-center gap-2 font-semibold"><CalendarDays className="size-4" aria-hidden /> {tr({ ar: "موعدك القادم", en: "Your next visit" })}</h2>
      {visit ? (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-xl font-semibold leading-snug">{tr(visit.when)}</span>
            <span className="text-ink-soft">{tr(VISIT_KIND[visit.kind])} · {tr(personById(visit.person).name)}{t ? ` · ${tr(companyById(t.provider).name)}` : ""}</span>
          </div>
          {then && (
            <p className="border-t border-foreground/10 pt-3 text-sm text-muted-foreground">
              {tr({ ar: "بعده: ", en: "Then: " })}<span className="text-ink-soft">{tr(VISIT_KIND[then.kind])} · {tr(personById(then.person).name)} · {tr(then.when)}</span>
            </p>
          )}
          <Link href="/supervisor/visits" className="mt-auto flex min-h-10 w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">{tr({ ar: "كل المواعيد", en: "All visits" })} <Go className="size-4" aria-hidden /></Link>
        </>
      ) : (
        <p className="text-ink-soft">{tr({ ar: "لا مواعيد مجدولة. جدول زيارة لأي متدرب.", en: "Nothing scheduled. Book a visit with any trainee." })}</p>
      )}
    </section>
  )
}

export function SupervisorLogs() {
  const tr = useT()
  const lang = useLang()
  const [done, setDone] = React.useState<Record<string, "approved" | "returned">>({})
  const [returning, setReturning] = React.useState<string | null>(null)
  const [comment, setComment] = React.useState("")
  // Oldest first: the next one due sits at the top.
  const pending = [...PENDING_LOGS].sort((a, b) => b.days - a.days)
  const open = pending.filter((l) => !done[l.id])
  const closed = pending.filter((l) => done[l.id])

  const row = (l: (typeof PENDING_LOGS)[number], isDone: boolean) => {
    const t = trainee(l.trainee)
    const p = personById(t.person)
    return (
      <li key={l.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <UserAvatar name={tr(p.name)} className="size-9" />
          <span className="font-semibold">{tr(p.name)}</span>
          <span className="text-sm text-muted-foreground tabular">{tr(companyById(t.provider).name)} · {lang === "ar" ? `الأسبوع ${l.week} · ${l.hours} ساعة` : `Week ${l.week} · ${l.hours} hours`}</span>
          {isDone ? (
            <StateBadge tone={toneOf(done[l.id])}>{done[l.id] === "approved" ? tr({ ar: "معتمد", en: "Approved" }) : tr({ ar: "أعيد للتعديل", en: "Returned" })}</StateBadge>
          ) : l.days > 7 ? (
            <StateBadge tone="danger">{lang === "ar" ? `منذ ${l.days} أيام` : `${l.days} days waiting`}</StateBadge>
          ) : null}
        </div>
        <p className="leading-relaxed text-ink-soft">{tr(l.summary)}</p>
        {!isDone && (
          <div className="flex flex-wrap gap-2">
            <Button className="h-10 rounded-full px-5" onClick={() => { setDone((d) => ({ ...d, [l.id]: "approved" })); toast(tr({ ar: "اعتُمد السجل وأُضيفت الساعات", en: "Log approved and hours added" })) }}><Check className="size-4" /> {tr({ ar: "اعتماد", en: "Approve" })}</Button>
            <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => { setComment(""); setReturning(l.id) }}><Undo2 className="size-4" /> {tr({ ar: "إعادة مع ملاحظة", en: "Return with a note" })}</Button>
          </div>
        )}
      </li>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {open.length > 0 && (
        <p className="text-sm text-muted-foreground tabular">
          {lang === "ar"
            ? `${num(lang, open.length)} سجلات بانتظارك · ${num(lang, open.reduce((n, l) => n + l.hours, 0))} ساعة تُضاف عند اعتمادها`
            : `${open.length} waiting · ${open.reduce((n, l) => n + l.hours, 0)} hours added once approved`}
        </p>
      )}
      {open.length === 0 ? (
        <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tr({ ar: "لا سجلات بانتظارك. أحسنت.", en: "No logs waiting for you. Nicely done." })}</p>
      ) : (
        <ul className="flex flex-col gap-3">{open.map((l) => row(l, false))}</ul>
      )}
      {closed.length > 0 && (
        <Section title={tr({ ar: "راجعتها الآن", en: "Reviewed just now" })}>
          <ul className="flex flex-col gap-3">{closed.map((l) => row(l, true))}</ul>
        </Section>
      )}
      <Panel
        open={!!returning}
        onOpenChange={(o) => !o && setReturning(null)}
        title={tr({ ar: "إعادة السجل للتعديل", en: "Return the log" })}
        description={tr({ ar: "تصل ملاحظتك للطالب مع السجل.", en: "Your note reaches the student with the log." })}
        footer={<Button className="h-12 rounded-full" disabled={comment.trim().length < 5} onClick={() => { setDone((d) => ({ ...d, [returning!]: "returned" })); setReturning(null); toast(tr({ ar: "أُعيد السجل مع ملاحظتك", en: "Log returned with your note" })) }}>{tr({ ar: "إعادة السجل", en: "Return log" })}</Button>}
      >
        <Field>
          <FieldLabel htmlFor="ret">{tr({ ar: "ملاحظتك", en: "Your note" })}</FieldLabel>
          <Textarea id="ret" rows={4} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={tr({ ar: "مثال: أضف ما أنجزته بالأرقام.", en: "For example: add what you achieved in numbers." })} />
        </Field>
      </Panel>
    </div>
  )
}

export function SupervisorVisits() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const visits = useMyVisits()
  const [schedule, setSchedule] = React.useState<{ trainee: string; id?: string } | null>(null)
  const [cancel, setCancel] = React.useState<{ id: string; text: string } | null>(null)
  const [day, setDay] = React.useState<Date | undefined>()
  const [time, setTime] = React.useState("10:00")
  const [kind, setKind] = React.useState<"visit" | "video">("visit")
  const [outcome, setOutcome] = React.useState<{ id: string; text: string } | null>(null)
  const today = new Date()
  const byTime = (a: CoopVisit, b: CoopVisit) => (a.at ?? 0) - (b.at ?? 0)
  const groups: { id: string; title: Txt; list: CoopVisit[] }[] = [
    { id: "requested", title: { ar: "تنتظر موعداً منك", en: "Waiting for a time from you" }, list: visits.filter((v) => v.state === "requested") },
    { id: "scheduled", title: { ar: "القادمة", en: "Coming up" }, list: visits.filter((v) => v.state === "scheduled").sort(byTime) },
    { id: "past", title: { ar: "السابقة والملغاة", en: "Past and cancelled" }, list: visits.filter((v) => v.state === "done" || v.state === "cancelled") },
  ]

  const confirmSchedule = () => {
    if (!schedule || !day) return
    const [h, m] = time.split(":").map(Number)
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m)
    const person = trainee(schedule.trainee).person
    const by: Txt = account ? { ar: account.name, en: account.name } : { ar: "المشرف الأكاديمي", en: "Academic supervisor" }
    if (schedule.id) updateVisit(schedule.id, { state: "scheduled", when: whenText(at), at: at.getTime(), kind })
    else addVisits([{ id: newId("sv"), person, kind, when: whenText(at), at: at.getTime(), state: "scheduled", by } satisfies CoopVisit])
    setSchedule(null)
    setDay(undefined)
    toast(tr({ ar: "حُدد الموعد وأُبلغ الطالب وجهة التدريب", en: "Scheduled; the student and the provider were told" }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground tabular">{lang === "ar" ? `${num(lang, groups[1].list.length)} مواعيد قادمة · ${num(lang, groups[0].list.length)} طلبات تنتظر موعداً` : `${groups[1].list.length} coming up · ${groups[0].list.length} waiting for a time`}</p>
        <Button className="h-11 w-fit rounded-full px-5" onClick={() => setSchedule({ trainee: TRAINEES[0].id })}><CalendarPlus className="size-4" /> {tr({ ar: "جدولة زيارة أو اجتماع", en: "Schedule a visit or meeting" })}</Button>
      </div>
      {visits.length === 0 && (
        <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tr({ ar: "لا مواعيد بعد. جدول أول زيارة لأي متدرب من الزر أعلاه.", en: "No visits yet. Book a first visit with any trainee using the button above." })}</p>
      )}
      {groups.filter((g) => g.list.length > 0).map((g) => (
        <Section key={g.id} title={tr(g.title)}>
          <ul className="flex flex-col gap-3">
            {g.list.map((v) => {
          const t = traineeOf(v.person)!
          const p = personById(v.person)
          return (
            <li key={v.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{tr(VISIT_KIND[v.kind])}</span>
                  <StateBadge tone={toneOf(v.state)}>{tr(VISIT_STATE[v.state])}</StateBadge>
                </div>
                <span className="text-sm text-muted-foreground">{tr(p.name)} · {tr(companyById(t.provider).name)} · {tr(v.when)}</span>
                {v.outcome && <p className="mt-1 rounded-2xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed">{tr(v.outcome)}</p>}
                {v.state === "cancelled" && v.reason && <p className="mt-1 text-sm text-muted-foreground">{tr({ ar: "سبب الإلغاء: ", en: "Reason: " })}{tr(v.reason)}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {v.state === "requested" && (
                  <>
                    <Button className="h-10 rounded-full px-5" onClick={() => setSchedule({ trainee: t.id, id: v.id })}>{tr({ ar: "حدد الموعد", en: "Set a time" })}</Button>
                    <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => setCancel({ id: v.id, text: "" })}>{tr({ ar: "اعتذار", en: "Decline" })}</Button>
                  </>
                )}
                {v.state === "scheduled" && (
                  <>
                    <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => setOutcome({ id: v.id, text: "" })}>{tr({ ar: "سجّل النتيجة", en: "Log outcome" })}</Button>
                    <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => setSchedule({ trainee: t.id, id: v.id })}>{tr({ ar: "تغيير الموعد", en: "Reschedule" })}</Button>
                    <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => setCancel({ id: v.id, text: "" })}>{tr({ ar: "إلغاء", en: "Cancel" })}</Button>
                  </>
                )}
                {(v.state === "done" || v.state === "cancelled") && <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => setSchedule({ trainee: t.id })}>{v.state === "done" ? tr({ ar: "احجز التالي", en: "Book the next one" }) : tr({ ar: "حدد موعداً جديداً", en: "Book a new time" })}</Button>}
              </div>
            </li>
          )
            })}
          </ul>
        </Section>
      ))}

      <Panel
        open={!!schedule}
        onOpenChange={(o) => !o && setSchedule(null)}
        title={tr({ ar: "جدولة موعد", en: "Schedule" })}
        footer={<Button className="h-12 rounded-full" disabled={!day} onClick={confirmSchedule}>{tr({ ar: "تأكيد الموعد", en: "Confirm" })}</Button>}
      >
        {schedule && (
          <>
            <Field>
              <FieldLabel htmlFor="tr-sel">{tr({ ar: "المتدرب", en: "Trainee" })}</FieldLabel>
              <SelectField id="tr-sel" value={schedule.trainee} onValueChange={(v) => setSchedule({ ...schedule, trainee: v })} options={TRAINEES.map((t) => ({ value: t.id, label: tr(personById(t.person).name) }))} />
            </Field>
            <div role="radiogroup" className="grid grid-cols-2 gap-2">
              {(["visit", "video"] as const).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={cn("min-h-12 rounded-xl border px-3 text-sm", kind === k ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
                  {k === "visit" ? tr({ ar: "زيارة ميدانية", en: "Field visit" }) : tr({ ar: "اجتماع مرئي", en: "Video meeting" })}
                </button>
              ))}
            </div>
            <Calendar mode="single" selected={day} onSelect={setDay} locale={lang === "ar" ? arSA : enUS} dir={lang === "ar" ? "rtl" : "ltr"} numerals="latn" disabled={[{ before: today }, { dayOfWeek: [5, 6] }]} className="rounded-2xl border p-3" />
            <div className="grid grid-cols-4 gap-2">
              {["09:00", "10:00", "11:30", "13:00"].map((t) => (
                <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)} className={cn("h-11 rounded-xl border tabular", time === t ? "border-foreground bg-foreground text-background" : "hover:bg-muted")} dir="ltr">{t}</button>
              ))}
            </div>
          </>
        )}
      </Panel>

      <Panel
        open={!!outcome}
        onOpenChange={(o) => !o && setOutcome(null)}
        title={tr({ ar: "نتيجة الزيارة", en: "Visit outcome" })}
        description={tr({ ar: "تُضاف إلى ملف تدريب الطالب ويراها مكتب الجامعة.", en: "Added to the student's co-op file; the university office sees it." })}
        footer={<Button className="h-12 rounded-full" disabled={!outcome || outcome.text.trim().length < 5} onClick={() => { updateVisit(outcome!.id, { state: "done", outcome: { ar: outcome!.text.trim(), en: outcome!.text.trim() } }); setOutcome(null); toast(tr({ ar: "سُجلت نتيجة الزيارة", en: "Visit outcome logged" })) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        <Textarea rows={5} value={outcome?.text ?? ""} onChange={(e) => setOutcome((o) => (o ? { ...o, text: e.target.value } : o))} aria-label={tr({ ar: "نتيجة الزيارة", en: "Visit outcome" })} />
      </Panel>
      <CancelVisitPanel value={cancel} onChange={setCancel} />
    </div>
  )
}

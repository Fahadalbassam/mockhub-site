"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { CalendarPlus, Check, Repeat, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SelectField } from "@/components/ui/select-field"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Stat, StatGrid } from "@/components/portal/stat"
import { Section } from "@/components/page-header"
import { Panel } from "@/components/portal/panel"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useLang, useT } from "@/components/providers/lang"
import { COMPANIES, companyById, EVAL_CRITERIA, EVAL_GRADES, personById, type CoopEvaluation, type CoopVisit, type VisitState } from "@/lib/data"
import { STUDENTS, UNI_TRAINEES } from "@/lib/data/org-extra"
import { num, type Txt } from "@/lib/i18n"
import { addVisits, newId, updateVisit, useCoopEvaluations, useCoopVisits, whenText } from "./campus-store"

export const VISIT_STATE: Record<VisitState, Txt> = {
  requested: { ar: "طلب من الطالب", en: "Requested" },
  scheduled: { ar: "محددة", en: "Scheduled" },
  done: { ar: "تمت", en: "Done" },
  cancelled: { ar: "أُلغيت", en: "Cancelled" },
}
export const VISIT_KIND: Record<CoopVisit["kind"], Txt> = { visit: { ar: "زيارة ميدانية", en: "Field visit" }, video: { ar: "اجتماع مرئي", en: "Video meeting" } }
const REPEATS = [
  { id: "none", label: { ar: "مرة واحدة", en: "Once" }, days: 0, count: 1 },
  { id: "w2", label: { ar: "كل أسبوعين، 4 مرات", en: "Every 2 weeks, 4 times" }, days: 14, count: 4 },
  { id: "m1", label: { ar: "كل شهر، 3 مرات", en: "Monthly, 3 times" }, days: 28, count: 3 },
  { id: "w1", label: { ar: "كل أسبوع، 4 مرات", en: "Weekly, 4 times" }, days: 7, count: 4 },
] as const
export const EVAL_KIND: Record<CoopEvaluation["kind"], Txt> = { mid: { ar: "تقييم منتصف التدريب", en: "Mid-term evaluation" }, final: { ar: "التقييم النهائي", en: "Final evaluation" } }
const OFFICE: Txt = { ar: "وحدة التدريب التعاوني", en: "Co-op unit" }

/** Co-op from the university's side: trainees, placements, visits, evaluations. */
export function UniversityCoop() {
  const tr = useT()
  const lang = useLang()
  const [trainees, setTrainees] = React.useState(UNI_TRAINEES)
  const [panel, setPanel] = React.useState<"place" | "visit" | null>(null)
  const [student, setStudent] = React.useState(STUDENTS.find((s) => s.coop === "next")?.person ?? "p11")
  const [provider, setProvider] = React.useState("namaa")
  const [visitFor, setVisitFor] = React.useState(UNI_TRAINEES[0].person)
  const [kind, setKind] = React.useState<CoopVisit["kind"]>("visit")
  const [when, setWhen] = React.useState("")
  const [repeat, setRepeat] = React.useState<(typeof REPEATS)[number]["id"]>("none")
  const [outcome, setOutcome] = React.useState<{ id: string; text: string } | null>(null)
  const [cancel, setCancel] = React.useState<{ id: string; text: string } | null>(null)
  const [visitTab, setVisitTab] = React.useState<"upcoming" | "past">("upcoming")
  const [evalOpen, setEvalOpen] = React.useState<string | null>(null)
  const visits = useCoopVisits()
  const evaluations = useCoopEvaluations().filter((e) => e.state === "submitted")
  const waiting = trainees.reduce((n, t) => n + t.logsWaiting, 0)
  const unplaced = STUDENTS.filter((s) => s.coop === "next" || s.coop === "none").filter((s) => s.status === "student")
  const upcoming = visits.filter((v) => v.state === "scheduled" || v.state === "requested").sort((a, b) => (a.at ?? 0) - (b.at ?? 0))
  const past = visits.filter((v) => v.state === "done" || v.state === "cancelled")
  const shownVisits = visitTab === "upcoming" ? upcoming : past
  const nextFor = (person: string) => upcoming.find((v) => v.person === person && v.state === "scheduled")
  const currentEval = evaluations.find((e) => e.id === evalOpen)

  const schedule = () => {
    const r = REPEATS.find((x) => x.id === repeat)!
    const start = new Date(when)
    const series = r.count > 1 ? newId("sr") : undefined
    const list: CoopVisit[] = Array.from({ length: r.count }, (_, i) => {
      const d = new Date(start.getTime() + i * r.days * 86_400_000)
      return { id: newId("uv"), person: visitFor, kind, when: whenText(d), at: d.getTime(), state: "scheduled", by: OFFICE, series }
    })
    addVisits(list)
    setPanel(null)
    setWhen("")
    setRepeat("none")
    setVisitTab("upcoming")
    toast(tr(r.count > 1 ? { ar: `جُدولت ${r.count} زيارات وأُبلغ المشرف والطالب`, en: `${r.count} visits scheduled; supervisor and student notified` } : { ar: "جُدولت الزيارة وأُبلغ المشرف والطالب", en: "Visit scheduled; supervisor and student notified" }))
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-2">
        <Button className="h-11 rounded-full px-5" onClick={() => setPanel("place")}><UserPlus className="size-4" /> {tr({ ar: "تسكين طالب", en: "Place a student" })}</Button>
        <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setPanel("visit")}><CalendarPlus className="size-4" /> {tr({ ar: "جدولة زيارة", en: "Schedule a visit" })}</Button>
      </div>
      <StatGrid>
        <Stat label={tr({ ar: "يتدربون الآن", en: "In co-op now" })} value={num(lang, trainees.length)} line={tr({ ar: "لدى 3 جهات تدريب", en: "With 3 providers" })} />
        <Stat label={tr({ ar: "سجلات بانتظار الاعتماد", en: "Logs waiting" })} value={num(lang, waiting)} line={tr({ ar: "يعتمدها المشرفون الأكاديميون", en: "Approved by academic supervisors" })} />
        <Stat label={tr({ ar: "بلا جهة تدريب", en: "Not placed yet" })} value={num(lang, unplaced.length)} line={tr({ ar: "يبدؤون الفصل القادم", en: "Starting next term" })} />
        <Stat label={tr({ ar: "زيارات قادمة", en: "Upcoming visits" })} value={num(lang, upcoming.filter((v) => v.state === "scheduled").length)} line={tr({ ar: "ميدانية ومرئية، من المكتب والمشرفين", en: "On site and by video, from the office and supervisors" })} />
      </StatGrid>
      <Section title={tr({ ar: "المتدربون", en: "Trainees" })}>
        <ul className="grid gap-3 lg:grid-cols-2">
          {trainees.map((t) => {
            const p = personById(t.person)
            const next = nextFor(t.person)
            return (
              <li key={t.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
                <div className="flex items-center gap-3">
                  <UserAvatar name={tr(p.name)} className="size-11" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{tr(p.name)}</span>
                    <span className="truncate text-sm text-muted-foreground">{tr(companyById(t.provider).name)} · {tr(t.supervisor)}</span>
                  </div>
                  {t.logsWaiting > 0 && <StateBadge tone="outline">{lang === "ar" ? `${t.logsWaiting} بانتظار الاعتماد` : `${t.logsWaiting} waiting`}</StateBadge>}
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">{lang === "ar" ? `الأسبوع ${t.week} من 28` : `Week ${t.week} of 28`}</span><span className="tabular">{t.hours} / 840</span></div>
                  <span className="h-1.5 rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground" style={{ width: `${(t.hours / 840) * 100}%` }} /></span>
                </div>
                {next && <span className="text-sm text-muted-foreground">{tr({ ar: "الزيارة القادمة: ", en: "Next visit: " })}{tr(next.when)}</span>}
                {t.logsWaiting > 0 && (
                  <Button variant="outline" className="h-10 w-fit rounded-full px-4" onClick={() => { setTrainees((l) => l.map((x) => (x.id === t.id ? { ...x, logsWaiting: 0, hours: x.hours + 40 * x.logsWaiting } : x))); toast(tr({ ar: "اعتُمدت السجلات وأُضيفت الساعات", en: "Logs approved and hours added" })) }}>
                    <Check className="size-4" /> {tr({ ar: "اعتماد السجلات والساعات", en: "Approve logs and hours" })}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title={tr({ ar: "الزيارات والاجتماعات", en: "Visits and meetings" })}>
        <Tabs value={visitTab} onValueChange={(v) => setVisitTab(v as "upcoming" | "past")}>
          <TabsList className="h-11 w-fit">
            <TabsTrigger value="upcoming" className="h-9 px-4">{tr({ ar: "القادمة", en: "Upcoming" })}</TabsTrigger>
            <TabsTrigger value="past" className="h-9 px-4">{tr({ ar: "السابقة والملغاة", en: "Past and cancelled" })}</TabsTrigger>
          </TabsList>
        </Tabs>
        {shownVisits.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{visitTab === "upcoming" ? tr({ ar: "لا زيارات قادمة. جدول زيارة لأي متدرب من الزر أعلاه.", en: "No upcoming visits. Schedule one for any trainee with the button above." }) : tr({ ar: "لا زيارات سابقة بعد.", en: "No past visits yet." })}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {shownVisits.map((v) => (
              <li key={v.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{tr(personById(v.person).name)}</span>
                    <StateBadge tone={toneOf(v.state)}>{tr(VISIT_STATE[v.state])}</StateBadge>
                    {v.series && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Repeat className="size-3.5" />{tr({ ar: "متكررة", en: "Repeats" })}</span>}
                  </div>
                  <span className="text-sm text-muted-foreground">{tr(VISIT_KIND[v.kind])} · {tr(v.when)} · {tr(v.by)}</span>
                  {v.outcome && <p className="mt-1 rounded-2xl bg-muted px-3.5 py-2.5 text-sm leading-relaxed">{tr(v.outcome)}</p>}
                  {v.state === "cancelled" && v.reason && <p className="mt-1 text-sm text-muted-foreground">{tr({ ar: "سبب الإلغاء: ", en: "Reason: " })}{tr(v.reason)}</p>}
                </div>
                {v.state === "scheduled" && (
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => setOutcome({ id: v.id, text: "" })}>{tr({ ar: "سجّل النتيجة", en: "Log outcome" })}</Button>
                    <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => setCancel({ id: v.id, text: "" })}>{tr({ ar: "إلغاء", en: "Cancel" })}</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title={tr({ ar: "تقييمات المشرفين", en: "Supervisor evaluations" })}>
        {evaluations.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tr({ ar: "تظهر هنا تقييمات منتصف التدريب والتقييمات النهائية حين يرسلها المشرفون.", en: "Mid-term and final evaluations show here once supervisors send them." })}</p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {evaluations.map((e) => {
              const avg = Object.values(e.scores).reduce((a, b) => a + b, 0) / Math.max(1, Object.values(e.scores).length)
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => setEvalOpen(e.id)} className="flex w-full flex-col gap-1 rounded-3xl border bg-card p-5 text-start hover:bg-muted/40">
                    <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(personById(e.person).name)} <StateBadge tone="sand">{tr(EVAL_KIND[e.kind])}</StateBadge></span>
                    <span className="text-sm text-muted-foreground">{tr(e.by)} · {tr(e.date)}</span>
                    <span className="text-sm">{lang === "ar" ? `المتوسط ${avg.toFixed(1)} من 5` : `Average ${avg.toFixed(1)} of 5`}{e.grade ? ` · ${tr(EVAL_GRADES[e.grade])}` : ""}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <Panel
        open={panel === "place"}
        onOpenChange={(o) => !o && setPanel(null)}
        title={tr({ ar: "تسكين طالب", en: "Place a student" })}
        description={tr({ ar: "تصل جهة التدريب دعوة باسم الطالب وخطاب الجامعة.", en: "The provider gets the student's name and the university letter." })}
        footer={<Button className="h-12 rounded-full" onClick={() => { setPanel(null); toast(tr({ ar: "أُرسل طلب التسكين إلى جهة التدريب", en: "Placement request sent to the provider" })) }}>{tr({ ar: "إرسال", en: "Send" })}</Button>}
      >
        <Field>
          <FieldLabel htmlFor="pl-s">{tr({ ar: "الطالب", en: "Student" })}</FieldLabel>
          <SelectField id="pl-s" value={student} onValueChange={setStudent} options={unplaced.map((s) => ({ value: s.person, label: tr(personById(s.person).name) }))} />
        </Field>
        <Field>
          <FieldLabel htmlFor="pl-p">{tr({ ar: "جهة التدريب", en: "Provider" })}</FieldLabel>
          <SelectField id="pl-p" value={provider} onValueChange={setProvider} options={COMPANIES.filter((c) => c.verified).map((c) => ({ value: c.id, label: tr(c.name) }))} />
        </Field>
      </Panel>
      <Panel
        open={panel === "visit"}
        onOpenChange={(o) => !o && setPanel(null)}
        title={tr({ ar: "جدولة زيارة", en: "Schedule a visit" })}
        description={tr({ ar: "تظهر في قائمة الزيارات ولدى المشرف الأكاديمي.", en: "It shows in the visit list and for the academic supervisor." })}
        footer={<Button className="h-12 rounded-full" disabled={!when} onClick={schedule}>{tr({ ar: "جدولة", en: "Schedule" })}</Button>}
      >
        <Field>
          <FieldLabel htmlFor="v-t">{tr({ ar: "المتدرب", en: "Trainee" })}</FieldLabel>
          <SelectField id="v-t" value={visitFor} onValueChange={setVisitFor} options={trainees.map((t) => ({ value: t.person, label: tr(personById(t.person).name) }))} />
        </Field>
        <Field>
          <FieldLabel htmlFor="v-k">{tr({ ar: "النوع", en: "Type" })}</FieldLabel>
          <SelectField id="v-k" value={kind} onValueChange={(v) => setKind(v as CoopVisit["kind"])} options={[{ value: "visit", label: tr(VISIT_KIND.visit) }, { value: "video", label: tr(VISIT_KIND.video) }]} />
        </Field>
        <Field><FieldLabel htmlFor="v-w">{tr({ ar: "الموعد", en: "When" })}</FieldLabel><Input id="v-w" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className="h-11" /></Field>
        <Field>
          <FieldLabel htmlFor="v-r">{tr({ ar: "التكرار", en: "Repeat" })}</FieldLabel>
          <SelectField id="v-r" value={repeat} onValueChange={(v) => setRepeat(v as typeof repeat)} options={REPEATS.map((r) => ({ value: r.id, label: tr(r.label) }))} />
        </Field>
      </Panel>
      <Panel
        open={!!outcome}
        onOpenChange={(o) => !o && setOutcome(null)}
        title={tr({ ar: "نتيجة الزيارة", en: "Visit outcome" })}
        description={tr({ ar: "تُضاف إلى ملف تدريب الطالب ويراها المشرف الأكاديمي.", en: "Added to the student's co-op file; the academic supervisor sees it." })}
        footer={<Button className="h-12 rounded-full" disabled={!outcome || outcome.text.trim().length < 5} onClick={() => { updateVisit(outcome!.id, { state: "done", outcome: { ar: outcome!.text.trim(), en: outcome!.text.trim() } }); setOutcome(null); toast(tr({ ar: "سُجلت نتيجة الزيارة", en: "Visit outcome logged" })) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        <Textarea rows={5} value={outcome?.text ?? ""} onChange={(e) => setOutcome((o) => (o ? { ...o, text: e.target.value } : o))} aria-label={tr({ ar: "نتيجة الزيارة", en: "Visit outcome" })} placeholder={tr({ ar: "مثال: المهام مناسبة، والطالب يحتاج متابعة في كتابة التقارير.", en: "For example: tasks fit the level; the student needs help with report writing." })} />
      </Panel>
      <CancelVisitPanel value={cancel} onChange={setCancel} />
      <Panel open={!!currentEval} onOpenChange={(o) => !o && setEvalOpen(null)} title={currentEval ? tr(personById(currentEval.person).name) : ""} description={currentEval ? `${tr(EVAL_KIND[currentEval.kind])} · ${tr(currentEval.by)} · ${tr(currentEval.date)}` : undefined}>
        {currentEval && <EvaluationView e={currentEval} />}
      </Panel>
    </div>
  )
}

/** Read-only view of one evaluation, shared by the office and the supervisor. */
export function EvaluationView({ e }: { e: CoopEvaluation }) {
  const tr = useT()
  const lang = useLang()
  return (
    <div className="flex flex-col gap-4">
      <dl className="flex flex-col gap-2 rounded-2xl bg-muted p-4 text-sm">
        {EVAL_CRITERIA.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-3"><dt>{tr(c.label)}</dt><dd className="font-medium tabular">{lang === "ar" ? `${e.scores[c.id] ?? "—"} من 5` : `${e.scores[c.id] ?? "—"} of 5`}</dd></div>
        ))}
        {e.grade && <div className="flex items-center justify-between gap-3 border-t pt-2"><dt>{tr({ ar: "التقدير المقترح", en: "Proposed grade" })}</dt><dd className="font-medium">{tr(EVAL_GRADES[e.grade])}</dd></div>}
      </dl>
      {(e.comment.ar || e.comment.en) && <p className="leading-relaxed">{tr(e.comment)}</p>}
    </div>
  )
}

/** Cancelling a visit, with an optional reason that reaches the student. */
export function CancelVisitPanel({ value, onChange }: { value: { id: string; text: string } | null; onChange: (v: { id: string; text: string } | null) => void }) {
  const tr = useT()
  return (
    <Panel
      open={!!value}
      onOpenChange={(o) => !o && onChange(null)}
      title={tr({ ar: "إلغاء الزيارة", en: "Cancel the visit" })}
      description={tr({ ar: "يُبلغ الطالب وجهة التدريب بالإلغاء. تبقى الزيارة في السجل بحالة «أُلغيت».", en: "The student and the provider are told. The visit stays on record as cancelled." })}
      footer={
        <Button
          variant="destructive"
          className="h-12 rounded-full"
          onClick={() => {
            const reason = value!.text.trim()
            updateVisit(value!.id, { state: "cancelled", ...(reason ? { reason: { ar: reason, en: reason } } : {}) })
            onChange(null)
            toast(tr({ ar: "أُلغيت الزيارة وأُبلغ الطالب", en: "Visit cancelled; the student was told" }))
          }}
        >
          {tr({ ar: "إلغاء الزيارة", en: "Cancel visit" })}
        </Button>
      }
    >
      <Field>
        <FieldLabel htmlFor="cx-r">{tr({ ar: "السبب (اختياري)", en: "Reason (optional)" })}</FieldLabel>
        <Textarea id="cx-r" rows={3} value={value?.text ?? ""} onChange={(e) => onChange(value ? { ...value, text: e.target.value } : value)} />
      </Field>
    </Panel>
  )
}

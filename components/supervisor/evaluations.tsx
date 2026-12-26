"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldLabel } from "@/components/ui/field"
import { StateBadge } from "@/components/portal/state-badge"
import { Panel } from "@/components/portal/panel"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { companyById, EVAL_CRITERIA, EVAL_DUE, EVAL_GRADES, personById, type CoopEvaluation } from "@/lib/data"
import { TRAINEES } from "@/lib/data/personal"
import { cn } from "@/lib/utils"
import { newId, saveEvaluation, todayText, useCoopEvaluations } from "@/components/university/campus-store"
import { EVAL_KIND, EvaluationView } from "@/components/university/coop"

type Draft = { id?: string; person: string; kind: CoopEvaluation["kind"]; scores: Record<string, number>; grade: string; comment: string }

/** Mid-term and final evaluations for each trainee. Sent ones reach the university office. */
export function SupervisorEvaluations() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const evaluations = useCoopEvaluations()
  const [draft, setDraft] = React.useState<Draft | null>(null)
  const [viewing, setViewing] = React.useState<CoopEvaluation | null>(null)
  const find = (person: string, kind: CoopEvaluation["kind"]) => evaluations.find((e) => e.person === person && e.kind === kind)

  const open = (person: string, kind: CoopEvaluation["kind"]) => {
    const e = find(person, kind)
    if (e?.state === "submitted") return setViewing(e)
    setDraft({ id: e?.id, person, kind, scores: e?.scores ?? {}, grade: e?.grade ?? "", comment: e ? e.comment.ar : "" })
  }
  const complete = !!draft && EVAL_CRITERIA.every((c) => draft.scores[c.id]) && (draft.kind === "mid" || !!draft.grade) && draft.comment.trim().length >= 10
  const save = (state: CoopEvaluation["state"]) => {
    if (!draft) return
    const by = account ? { ar: account.name, en: account.name } : { ar: "المشرف الأكاديمي", en: "Academic supervisor" }
    const text = draft.comment.trim()
    saveEvaluation({ id: draft.id ?? newId("ev"), person: draft.person, kind: draft.kind, scores: draft.scores, grade: draft.kind === "final" ? draft.grade : undefined, comment: { ar: text, en: text }, by, date: todayText(), state })
    setDraft(null)
    toast(tr(state === "submitted" ? { ar: "أُرسل التقييم إلى مكتب الجامعة", en: "Evaluation sent to the university office" } : { ar: "حُفظ التقييم مسودةً", en: "Evaluation saved as a draft" }))
  }

  const status = (person: string, kind: CoopEvaluation["kind"], week: number) => {
    const e = find(person, kind)
    if (e?.state === "submitted") return <StateBadge tone="success">{tr({ ar: "أُرسل", en: "Sent" })}</StateBadge>
    if (e?.state === "draft") return <StateBadge tone="outline">{tr({ ar: "مسودة", en: "Draft" })}</StateBadge>
    const left = EVAL_DUE[kind] - week
    return <span className="text-xs text-muted-foreground">{left > 0 ? tr({ ar: `مستحق بعد ${left} أسابيع`, en: `Due in ${left} weeks` }) : tr({ ar: "مستحق الآن", en: "Due now" })}</span>
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-3 md:grid-cols-2">
        {TRAINEES.map((t) => {
          const p = personById(t.person)
          return (
            <li key={t.id} className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
              <div className="flex items-center gap-3">
                <UserAvatar name={tr(p.name)} className="size-11" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{tr(p.name)}</span>
                  <span className="truncate text-sm text-muted-foreground">{tr(companyById(t.provider).name)} · {lang === "ar" ? `الأسبوع ${t.week} من 28` : `Week ${t.week} of 28`}</span>
                </span>
              </div>
              {(["mid", "final"] as const).map((k) => {
                const e = find(t.person, k)
                const locked = k === "final" && find(t.person, "mid")?.state !== "submitted"
                return (
                  <div key={k} className="flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3">
                    <span className="flex flex-col gap-1">
                      <span className="text-sm font-medium">{tr(EVAL_KIND[k])}</span>
                      {status(t.person, k, t.week)}
                    </span>
                    <Button variant={e?.state === "submitted" ? "ghost" : "outline"} className="h-10 rounded-full px-4" disabled={locked} onClick={() => open(t.person, k)}>
                      {e?.state === "submitted" ? tr({ ar: "عرض", en: "View" }) : e ? tr({ ar: "متابعة", en: "Continue" }) : tr({ ar: "تعبئة", en: "Fill in" })}
                    </Button>
                  </div>
                )
              })}
            </li>
          )
        })}
      </ul>
      <p className="text-xs text-muted-foreground">{tr({ ar: "يُفتح التقييم النهائي بعد إرسال تقييم منتصف التدريب. لا يعدَّل التقييم بعد إرساله.", en: "The final evaluation opens after the mid-term one is sent. An evaluation can't be changed once sent." })}</p>

      <Panel
        open={!!draft}
        onOpenChange={(o) => !o && setDraft(null)}
        title={draft ? tr(EVAL_KIND[draft.kind]) : ""}
        description={draft ? `${tr(personById(draft.person).name)} · ${tr({ ar: "يراه مكتب الجامعة بعد الإرسال", en: "The university office sees it once sent" })}` : undefined}
        footer={
          <div className="flex gap-2">
            <Button variant="ghost" className="h-12 rounded-full px-4" onClick={() => save("draft")}>{tr({ ar: "حفظ كمسودة", en: "Save draft" })}</Button>
            <Button className="h-12 flex-1 rounded-full" disabled={!complete} onClick={() => save("submitted")}>{tr({ ar: "إرسال التقييم", en: "Send evaluation" })}</Button>
          </div>
        }
      >
        {draft && (
          <>
            {EVAL_CRITERIA.map((c) => (
              <div key={c.id} role="radiogroup" aria-label={tr(c.label)} className="flex flex-col gap-2">
                <span className="text-sm font-medium">{tr(c.label)}</span>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={draft.scores[c.id] === n} onClick={() => setDraft({ ...draft, scores: { ...draft.scores, [c.id]: n } })} className={cn("h-11 rounded-xl border tabular", draft.scores[c.id] === n ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{n}</button>
                  ))}
                </div>
              </div>
            ))}
            <p className="-mt-1 text-xs text-muted-foreground">{tr({ ar: "1 ضعيف · 3 يلبي المتوقع · 5 يتجاوزه بوضوح", en: "1 weak · 3 meets expectations · 5 clearly exceeds them" })}</p>
            {draft.kind === "final" && (
              <div role="radiogroup" aria-label={tr({ ar: "التقدير المقترح", en: "Proposed grade" })} className="flex flex-col gap-2">
                <span className="text-sm font-medium">{tr({ ar: "التقدير المقترح", en: "Proposed grade" })}</span>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(EVAL_GRADES).map(([id, l]) => (
                    <button key={id} type="button" role="radio" aria-checked={draft.grade === id} onClick={() => setDraft({ ...draft, grade: id })} className={cn("min-h-11 rounded-xl border px-4 text-sm", draft.grade === id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>{tr(l)}</button>
                  ))}
                </div>
              </div>
            )}
            <Field>
              <FieldLabel htmlFor="ev-c">{tr({ ar: "ملاحظاتك", en: "Your notes" })}</FieldLabel>
              <Textarea id="ev-c" rows={4} value={draft.comment} onChange={(e) => setDraft({ ...draft, comment: e.target.value })} placeholder={tr({ ar: "نقاط القوة، وما يحتاج تطويراً، وما سمعته من جهة التدريب.", en: "Strengths, what needs work, and what you heard from the provider." })} />
            </Field>
          </>
        )}
      </Panel>
      <Panel open={!!viewing} onOpenChange={(o) => !o && setViewing(null)} title={viewing ? tr(EVAL_KIND[viewing.kind]) : ""} description={viewing ? `${tr(personById(viewing.person).name)} · ${tr(viewing.date)}` : undefined}>
        {viewing && <EvaluationView e={viewing} />}
      </Panel>
    </div>
  )
}

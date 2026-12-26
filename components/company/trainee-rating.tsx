"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useKept } from "@/components/jobs-public/use-kept"
import { useLang } from "@/components/providers/lang"
import { COMPANY_TRAINEES, IS_SKILLS, RATING_LEVELS, type Trainee } from "@/lib/data/coop-ratings"
import { num, tx } from "@/lib/i18n"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"

type Kept = Record<string, { scores: number[]; parts: string[][]; note?: string; at: number }>

/** The workplace supervisor's trainees, and the mid-term rating: one skill per screen. */
export function TraineeRating() {
  const lang = useLang()
  const { value: kept, set } = useKept<Kept>("coopRatings", {})
  const [open, setOpen] = React.useState<string | null>(null)
  const trainee = COMPANY_TRAINEES.find((x) => x.id === open)
  if (trainee) return <RateFlow trainee={trainee} onClose={() => setOpen(null)} onDone={(r) => { set((p) => ({ ...p, [trainee.id]: r })); setOpen(null); toast(tx(lang, { ar: "أُرسل التقييم. تصل الجامعة الأرقام مجمّعة فقط.", en: "Rating sent. The university only sees totals." })) }} />

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <ul className="flex flex-col gap-3">
        {COMPANY_TRAINEES.map((tr) => {
          const done = kept[tr.id]?.scores ?? tr.rated
          return (
            <li key={tr.id} className="flex flex-wrap items-center gap-4 rounded-3xl border bg-card p-4 md:p-5">
              <UserAvatar name={tx(lang, tr.name)} className="size-11" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="font-semibold">{tx(lang, tr.name)}</span>
                <span className="text-sm text-muted-foreground">{tx(lang, tr.major)} · {tx(lang, tr.uni)}</span>
                <span className="flex items-center gap-2 whitespace-nowrap text-xs text-muted-foreground">
                  <span className="h-1.5 w-16 shrink-0 sm:w-24 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground" style={{ width: `${(tr.week / tr.weeks) * 100}%` }} /></span>
                  {tx(lang, { ar: `الأسبوع ${num("ar", tr.week)} من ${num("ar", tr.weeks)}`, en: `Week ${tr.week} of ${tr.weeks}` })}
                </span>
              </div>
              {done ? (
                <span className="flex basis-full items-center gap-2 ps-15 text-sm sm:basis-auto sm:ps-0"><Check className="size-4 text-success" />{tx(lang, { ar: "قُيّم", en: "Rated" })} · <span className="tabular">{(done.reduce((a, b) => a + b, 0) / done.length).toFixed(1)}</span></span>
              ) : tr.due ? (
                <Button onClick={() => { setOpen(tr.id); window.scrollTo({ top: 0 }) }} className="h-10 w-full rounded-full px-5 sm:w-auto">{tx(lang, { ar: "قيّم الآن", en: "Rate now" })}</Button>
              ) : (
                <span className="basis-full ps-15 text-sm text-muted-foreground sm:basis-auto sm:ps-0">{tx(lang, { ar: "التقييم القادم في الأسبوع 8", en: "Next rating in week 8" })}</span>
              )}
            </li>
          )
        })}
      </ul>
      <aside className="flex flex-col gap-3 rounded-3xl bg-sand-soft p-5 text-sm leading-relaxed">
        <b className="font-semibold">{tx(lang, { ar: "لماذا مهارة واحدة كل مرة؟", en: "Why one skill at a time?" })}</b>
        <p>{tx(lang, { ar: "تقييم سريع وصادق من الهاتف بين المهام: خمس شاشات، دقيقتان. ما تكتبه يصل الطالبة كاملاً، ويصل جامعتها مجمّعاً مع تقييمات الشركات الأخرى.", en: "A quick, honest rating from your phone between tasks: five screens, two minutes. The student sees all of it; her university only sees it totalled with other companies' ratings." })}</p>
        <p className="text-muted-foreground">{tx(lang, { ar: "حين تضعف المهارة نفسها عند عشرة متدربين أو أكثر من القسم نفسه، تقترح موك هب على القسم مقرراً يسدها.", en: "When ten or more trainees from one department are weak in the same skill, MockHub suggests a course to close it." })}</p>
      </aside>
    </div>
  )
}

function RateFlow({ trainee, onClose, onDone }: { trainee: Trainee; onClose: () => void; onDone: (r: Kept[string]) => void }) {
  const lang = useLang()
  const skills = IS_SKILLS
  const [i, setI] = React.useState(0)
  const [scores, setScores] = React.useState<number[]>(() => skills.map(() => 0))
  const [parts, setParts] = React.useState<string[][]>(() => skills.map(() => []))
  const [note, setNote] = React.useState("")
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const last = i === skills.length
  const s = skills[i]
  const head = React.useRef<HTMLHeadingElement>(null)
  React.useEffect(() => { head.current?.focus() }, [i])

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-5">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => (i ? setI(i - 1) : onClose())} className="flex size-10 items-center justify-center rounded-full border bg-card" aria-label={tx(lang, { ar: "رجوع", en: "Back" })}><Back className="size-4" /></button>
        <span className="flex-1 font-semibold">{tx(lang, trainee.due ?? { ar: "تقييم", en: "Rating" })}</span>
        <button type="button" onClick={onClose} className="min-h-10 text-sm text-muted-foreground hover:text-foreground">{tx(lang, { ar: "حفظ والعودة لاحقاً", en: "Save for later" })}</button>
      </div>
      <div className="flex items-center gap-3 rounded-2xl border bg-card p-3">
        <UserAvatar name={tx(lang, trainee.name)} className="size-10" />
        <span className="flex min-w-0 flex-1 flex-col"><span className="font-semibold">{tx(lang, trainee.name)}</span><span className="truncate text-xs text-muted-foreground">{tx(lang, trainee.major)} · {tx(lang, trainee.uni)}</span></span>
        <span className="rounded-full bg-sand-soft px-2.5 py-1 text-xs">{tx(lang, { ar: `الأسبوع ${num("ar", trainee.week)}`, en: `Week ${trainee.week}` })}</span>
      </div>
      <div className="flex flex-col gap-2">
        <span className="flex justify-between text-xs text-muted-foreground"><span>{last ? tx(lang, { ar: "المراجعة", en: "Review" }) : tx(lang, { ar: `المهارة ${num("ar", i + 1)} من ${num("ar", skills.length)}`, en: `Skill ${i + 1} of ${skills.length}` })}</span><span>{tx(lang, trainee.major)}</span></span>
        <span className="grid gap-1" style={{ gridTemplateColumns: `repeat(${skills.length},minmax(0,1fr))` }} aria-hidden>{skills.map((_, k) => <span key={k} className={cn("h-1 rounded-full", k < i || last ? "bg-foreground" : k === i ? "bg-stone" : "bg-muted")} />)}</span>
      </div>

      {!last ? (
        <div key={s.id} className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in">
          <div>
            <h2 ref={head} tabIndex={-1} className="text-2xl font-semibold leading-tight outline-none">{tx(lang, s.name)}</h2>
            <p className="mt-1 text-muted-foreground">{tx(lang, s.ask)}</p>
          </div>
          <div role="radiogroup" aria-label={tx(lang, s.name)} className="flex flex-col gap-2">
            {RATING_LEVELS.map((l, k) => {
              const on = scores[i] === k + 1
              return (
                <button key={l.en} type="button" role="radio" aria-checked={on} onClick={() => setScores((p) => p.map((x, q) => (q === i ? k + 1 : x)))}
                  className={cn("flex min-h-12 items-center gap-3 rounded-2xl border bg-card px-3 text-start transition-colors", on ? "border-foreground bg-sand-soft/60" : "hover:border-stone")}>
                  <span className={cn("flex size-7 items-center justify-center rounded-full text-sm tabular", on ? (k < 2 ? "bg-destructive text-white" : "bg-foreground text-background") : "bg-muted text-ink-soft")}>{k + 1}</span>
                  {tx(lang, l)}
                </button>
              )
            })}
          </div>
          {scores[i] > 0 && scores[i] <= 3 && (
            <div className="flex flex-col gap-2">
              <span className="text-sm text-muted-foreground">{tx(lang, { ar: "أين بالتحديد؟ اختياري", en: "Where exactly? Optional" })}</span>
              <div className="flex flex-wrap gap-2">
                {s.parts.map((p) => {
                  const on = parts[i].includes(p.en)
                  return <button key={p.en} type="button" aria-pressed={on} onClick={() => setParts((pp) => pp.map((x, q) => (q === i ? (on ? x.filter((y) => y !== p.en) : [...x, p.en]) : x)))} className={cn("h-9 rounded-full border px-3.5 text-sm", on ? "border-foreground bg-foreground text-background" : "bg-card")}>{tx(lang, p)}</button>
                })}
              </div>
            </div>
          )}
          <p className="text-xs text-muted-foreground">{tx(lang, { ar: "تصل الجامعة تقييمات مجمّعة فقط، ولا يظهر اسم المتدرب في أي فجوة.", en: "The university only gets totals; the trainee's name never shows in a gap." })}</p>
          <Button disabled={!scores[i]} onClick={() => setI(i + 1)} className="h-12 rounded-full text-base">
            {i + 1 < skills.length ? tx(lang, { ar: `التالي: ${skills[i + 1].name.ar}`, en: `Next: ${skills[i + 1].name.en}` }) : tx(lang, { ar: "راجع التقييم", en: "Review the rating" })}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in">
          <h2 ref={head} tabIndex={-1} className="text-2xl font-semibold outline-none">{tx(lang, { ar: "راجع قبل الإرسال", en: "Review before sending" })}</h2>
          <ul className="flex flex-col divide-y rounded-2xl border bg-card px-4">
            {skills.map((k, q) => (
              <li key={k.id}>
                <button type="button" onClick={() => setI(q)} className="flex min-h-12 w-full items-center gap-3 py-2 text-start text-sm">
                  <span className="flex-1">{tx(lang, k.name)}</span>
                  <span className="flex gap-1" aria-hidden>{[1, 2, 3, 4, 5].map((d) => <span key={d} className={cn("size-2.5 rounded-full", d <= scores[q] ? (scores[q] <= 2 ? "bg-destructive" : "bg-foreground") : "bg-muted")} />)}</span>
                  <span className="w-20 text-end text-muted-foreground">{tx(lang, RATING_LEVELS[scores[q] - 1])}</span>
                </button>
              </li>
            ))}
          </ul>
          <label className="flex flex-col gap-2 text-sm">
            <span className="text-muted-foreground">{tx(lang, { ar: "كلمة للمتدرب، اختياري", en: "A note for the trainee, optional" })}</span>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder={tx(lang, { ar: "سريعة في التعلم ودقيقة في التقارير…", en: "Quick to learn and precise in reports…" })} />
          </label>
          <Button onClick={() => onDone({ scores, parts, note: note.trim() || undefined, at: Date.now() })} className="h-12 rounded-full text-base">{tx(lang, { ar: "أرسل التقييم", en: "Send the rating" })}</Button>
        </div>
      )}
    </div>
  )
}

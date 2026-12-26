"use client"

import * as React from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useKept } from "@/components/jobs-public/use-kept"
import { useLang } from "@/components/providers/lang"
import { GAP_PROGRAMMES, GAP_RECOMMENDATIONS, GAP_SKILLS, gapNote, type GapRecommendation } from "@/lib/data/skill-gaps"
import { num, tx } from "@/lib/i18n"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"

type Decision = "council" | "later"
const one = (v: number) => v.toFixed(1)
const shade = (d: number) => (d <= -0.8 ? "bg-[#C9786F] text-white" : d <= -0.3 ? "bg-[#E7C9C3] text-[#1F1D1A]" : d < 0.3 ? "bg-[#F4EFE6] text-[#1F1D1A] dark:bg-[#2E2B27] dark:text-[#F5F2EC]" : "bg-[#C5D6C9] text-[#1F1D1A]")
const Hex = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 54 54" className={cn("shrink-0", className)} aria-hidden><polygon points="27,3 48,15 48,39 27,51 6,39 6,15" fill="#3A4560" /><path d="M19 27h16M27 19v16" stroke="#F5F2EC" strokeWidth="4" strokeLinecap="round" /></svg>
)

function useDecisions() {
  const { value, set } = useKept<Record<string, Decision>>("skillGapDecisions", {})
  const decide = (key: string, d: Decision, lang: "ar" | "en") => {
    set((p) => ({ ...p, [key]: d }))
    toast(d === "council" ? tx(lang, { ar: "أُضيفت التوصية إلى جدول مجلس القسم", en: "Added to the department council's agenda" }) : tx(lang, { ar: "نعيد عرضها عليكم مع تقييمات الفصل القادم", en: "We'll show it again with next term's ratings" }))
  }
  return { decisions: value, decide }
}

function RecActions({ rec, decision, onDecide, tone }: { rec: GapRecommendation; decision?: Decision; onDecide: (d: Decision) => void; tone: "navy" | "light" }) {
  const lang = useLang()
  if (decision) return <p className={cn("flex items-center gap-2 text-sm font-medium", tone === "navy" ? "text-[#F5F2EC]" : "text-[#1F1D1A]")}><Check className="size-4" />{decision === "council" ? tx(lang, { ar: "على جدول مجلس القسم", en: "On the department council's agenda" }) : tx(lang, { ar: "مؤجلة إلى الفصل القادم", en: "Held until next term" })}</p>
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => onDecide("council")} className={cn("h-10 rounded-full px-5", tone === "navy" ? "bg-[#F5F2EC] text-[#1F1D1A] hover:bg-white" : "bg-[#1F1D1A] text-[#F5F2EC] hover:bg-[#2E2B27]")}>{tx(lang, { ar: "عرضها على مجلس القسم", en: "Take it to the council" })}</Button>
      <Button variant="outline" onClick={() => onDecide("later")} className={cn("h-10 rounded-full px-5", tone === "navy" ? "border-[#8C97B5] bg-transparent text-[#F5F2EC] hover:bg-white/10" : "border-[#1F1D1A]/25 bg-white text-[#1F1D1A] hover:bg-[#F1F0EC]")} aria-label={tx(lang, { ar: `لاحقاً: ${rec.course.ar}`, en: `Later: ${rec.course.en}` })}>{tx(lang, { ar: "لاحقاً", en: "Later" })}</Button>
    </div>
  )
}

export function SkillGaps() {
  const lang = useLang()
  const [sel, setSel] = React.useState("is-2")
  const { decisions, decide } = useDecisions()
  const [pid, sk] = sel.split("-")
  const p = GAP_PROGRAMMES.find((x) => x.id === pid)!
  const j = Number(sk)
  const v = p.v![j], b = p.b![j]
  const rec = GAP_RECOMMENDATIONS.find((r) => r.key === sel)
  const open = GAP_RECOMMENDATIONS.filter((r) => !decisions[r.key])

  return (
    <div className="flex flex-col gap-6">
      {/* Phones: the suggestions first, one card each (the heatmap follows) */}
      <div className="flex flex-col gap-3 md:hidden">
        {open.slice(0, 1).map((r) => {
          const rp = GAP_PROGRAMMES.find((x) => x.id === r.key.split("-")[0])!
          const rj = Number(r.key.split("-")[1])
          return (
            <section key={r.key} className="flex flex-col gap-3 rounded-3xl bg-[#3A4560] p-5 text-[#F5F2EC]">
              <span className="text-xs text-[#C9CEDC]">{tx(lang, { ar: "توصية من موك هب", en: "A suggestion from MockHub" })} · {tx(lang, rp.name)}</span>
              <h2 className="text-xl font-semibold leading-snug">{tx(lang, { ar: "مقرر مقترح: ", en: "Suggested course: " })}{tx(lang, r.course)}</h2>
              <p className="text-sm leading-relaxed text-[#DDE1EA]">{tx(lang, { ar: `${rp.ratings} تقييماً من ${rp.companies} شركات وضعت ${GAP_SKILLS[rj].ar} عند ${one(rp.v![rj])} من 5.`, en: `${rp.ratings} ratings from ${rp.companies} companies put ${GAP_SKILLS[rj].en.toLowerCase()} at ${rp.v![rj].toFixed(1)} of 5.` })}</p>
              <RecActions rec={r} tone="navy" onDecide={(d) => decide(r.key, d, lang)} />
            </section>
          )
        })}
        {open.length > 1 && <p className="text-sm text-muted-foreground">{tx(lang, { ar: `و${num(lang, open.length - 1)} توصيات أخرى في الجدول أدناه.`, en: `And ${open.length - 1} more suggestions in the table below.` })}</p>}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <section className="rounded-3xl border bg-card p-4 md:p-6" aria-labelledby="gaps-grid">
            <h2 id="gaps-grid" className="sr-only">{tx(lang, { ar: "المهارات حسب البرنامج", en: "Skills by programme" })}</h2>
            <div>
              <div role="grid">
                <div role="row" className="mb-1.5 grid grid-cols-[5rem_repeat(6,minmax(0,1fr))] items-end gap-1 sm:grid-cols-[9.5rem_repeat(6,minmax(0,1fr))] sm:gap-1.5">
                  <span role="columnheader" className="text-xs text-muted-foreground">{tx(lang, { ar: "البرنامج · التقييمات", en: "Programme · ratings" })}</span>
                  {GAP_SKILLS.map((s) => <span role="columnheader" key={s.en} className="text-center text-[0.6rem] leading-tight text-muted-foreground sm:text-xs">{tx(lang, s)}</span>)}
                </div>
                {GAP_PROGRAMMES.map((r) => (
                  <div role="row" key={r.id} className="mb-1.5 grid grid-cols-[5rem_repeat(6,minmax(0,1fr))] items-center gap-1 sm:grid-cols-[9.5rem_repeat(6,minmax(0,1fr))] sm:gap-1.5">
                    <span role="rowheader" className="text-xs leading-tight sm:text-sm">{tx(lang, r.name)}<span className="block text-[0.65rem] text-muted-foreground sm:text-xs">{r.v ? tx(lang, { ar: `${num("ar", r.ratings)} تقييماً`, en: `${r.ratings} ratings` }) : tx(lang, { ar: `${num("ar", r.ratings)} تقييمات · مخفي`, en: `${r.ratings} ratings · hidden` })}</span></span>
                    {GAP_SKILLS.map((s, k) => {
                      if (!r.v || !r.b) return <span role="gridcell" key={s.en} aria-label={tx(lang, { ar: "أقل من عشرة متدربين", en: "Fewer than ten trainees" })} className="flex h-9 items-center justify-center rounded-lg border border-dashed sm:h-11 sm:rounded-xl text-muted-foreground">–</span>
                      const key = `${r.id}-${k}`, on = key === sel, hasRec = GAP_RECOMMENDATIONS.some((x) => x.key === key)
                      return (
                        <button role="gridcell" key={s.en} type="button" onClick={() => setSel(key)} aria-selected={on} aria-label={`${tx(lang, r.name)}، ${tx(lang, s)}: ${r.v[k].toFixed(1)}`}
                          className={cn("relative flex h-9 items-center justify-center rounded-lg text-xs font-medium sm:h-11 sm:rounded-xl sm:text-sm tabular transition-shadow", shade(r.v[k] - r.b[k]), on && "ring-2 ring-foreground ring-offset-2 ring-offset-card")}>
                          {one(r.v[k])}
                          {hasRec && <Hex className="absolute end-1 top-1 size-3" />}
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1" aria-hidden>{["bg-[#C9786F]", "bg-[#E7C9C3]", "bg-[#F4EFE6]", "bg-[#C5D6C9]"].map((c) => <span key={c} className={cn("h-3 w-5 rounded", c)} />)}</span>
              <span>{tx(lang, { ar: "من الأضعف إلى الأقوى، مقارنة بالتخصص نفسه في كل الجامعات", en: "Weakest to strongest, against the same major at every university" })}</span>
              <span className="flex items-center gap-1"><Hex className="size-3" />{tx(lang, { ar: "مقرر مقترح", en: "Suggested course" })}</span>
              <span>– {tx(lang, { ar: "أقل من عشرة متدربين", en: "fewer than ten trainees" })}</span>
            </div>
          </section>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <div className="rounded-3xl border bg-card p-4"><dt className="text-sm text-muted-foreground">{tx(lang, { ar: "فجوات تستدعي مقرراً", en: "Gaps that call for a course" })}</dt><dd className="text-2xl font-semibold tabular">{num(lang, GAP_RECOMMENDATIONS.length)}</dd><dd className="text-xs text-muted-foreground">{tx(lang, { ar: "في أربعة برامج من خمسة", en: "in four programmes of five" })}</dd></div>
            <div className="rounded-3xl border bg-card p-4"><dt className="text-sm text-muted-foreground">{tx(lang, { ar: "أقوى ما عندكم", en: "Your strongest" })}</dt><dd className="font-semibold leading-snug">{tx(lang, { ar: "الأدوات في نظم المعلومات", en: "Tools in information systems" })}</dd><dd className="text-xs text-muted-foreground">{tx(lang, { ar: "4.1 من 5، أعلى من التخصص بـ 0.4", en: "4.1 of 5, 0.4 above the major" })}</dd></div>
            <div className="col-span-2 rounded-3xl bg-sand-soft p-4 text-sm leading-relaxed md:col-span-1"><b className="font-semibold">{tx(lang, { ar: "ماذا يعني هذا؟", en: "What does this mean?" })}</b> {tx(lang, { ar: "الشركات راضية عن معرفة طلابكم، وتريد منهم أدوات السوق وكتابة أوضح.", en: "Companies are happy with your students' knowledge, and want market tools and clearer writing from them." })}</div>
          </dl>
        </div>

        {/* The chosen cell: the evidence, and the suggestion if there is one */}
        <aside className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6" aria-live="polite">
          <div>
            <span className="text-sm text-muted-foreground">{tx(lang, p.name)} · {tx(lang, { ar: `${num("ar", p.ratings)} تقييماً`, en: `${p.ratings} ratings` })}</span>
            <h2 className="text-xl font-semibold">{tx(lang, GAP_SKILLS[j])}</h2>
          </div>
          <p className="flex items-baseline gap-3"><span className={cn("text-5xl font-semibold leading-none tabular", v - b <= -0.3 ? "text-destructive" : "")}>{one(v)}</span><span className="text-sm text-muted-foreground">{tx(lang, { ar: `من 5 · ${num("ar", p.ratings)} تقييماً من ${num("ar", p.companies)} شركات`, en: `of 5 · ${p.ratings} ratings from ${p.companies} companies` })}</span></p>
          <div className="flex flex-col gap-2 text-sm">
            {[[{ ar: "القسم", en: "Department" }, v, true], [{ ar: "كل متدربي التخصص على موك هب", en: "Every trainee in the major on MockHub" }, b, false]].map(([l, x, mine]) => (
              <div key={(l as { en: string }).en} className="flex flex-col gap-1">
                <span className="flex justify-between text-muted-foreground"><span>{tx(lang, l as { ar: string; en: string })}</span><span className="tabular">{one(x as number)}</span></span>
                <span className="block h-2 overflow-hidden rounded-full bg-muted"><span className={cn("block h-full rounded-full", mine ? (v - b <= -0.3 ? "bg-destructive" : "bg-foreground") : "bg-stone/60")} style={{ width: `${((x as number) / 5) * 100}%` }} /></span>
              </div>
            ))}
          </div>
          {rec ? (
            <>
              <p className="text-sm leading-relaxed text-muted-foreground"><b className="font-semibold text-foreground">{tx(lang, { ar: "ما قاله المشرفون:", en: "What supervisors said:" })}</b> {tx(lang, rec.said)}</p>
              <div className="flex flex-col gap-3 rounded-2xl bg-[#E1E4EC] p-4 text-[#1F1D1A]">
                <span className="flex items-center gap-2"><Hex className="size-7" /><b className="font-semibold">{tx(lang, { ar: "مقرر مقترح: ", en: "Suggested course: " })}{tx(lang, rec.course)}</b></span>
                <span className="text-xs text-[#4A463F]">{tx(lang, rec.level)}</span>
                <ul className="flex flex-col gap-1.5 text-sm">
                  {rec.why.map((w) => <li key={w.en} className="flex gap-2"><span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#5B8A66] text-white"><Check className="size-2.5" strokeWidth={3} /></span>{tx(lang, w)}</li>)}
                </ul>
                <RecActions rec={rec} decision={decisions[rec.key]} tone="light" onDecide={(d) => decide(rec.key, d, lang)} />
              </div>
            </>
          ) : (
            <p className="rounded-2xl bg-muted p-4 text-sm leading-relaxed">{tx(lang, gapNote(v - b))}</p>
          )}
          <p className="mt-auto text-xs leading-relaxed text-muted-foreground">{tx(lang, { ar: "المصدر: تقييمات التدريب التعاوني على موك هب لهذا الفصل. لا يظهر رقم وراءه أقل من عشرة متدربين، ولا تظهر أسماء الطلاب.", en: "Source: this term's co-op ratings on MockHub. No figure shows with fewer than ten trainees behind it, and no student names show." })}</p>
        </aside>
      </div>
    </div>
  )
}

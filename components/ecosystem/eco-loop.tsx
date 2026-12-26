"use client"

import * as React from "react"
import { BarChart3, Building2, ClipboardCheck, GraduationCap, HardHat, PlusCircle } from "lucide-react"
import { useLang } from "@/components/providers/lang"
import { GroupMark, IncubatorMark, JobsMark, SeerahMark, RihlatiMark } from "@/components/brand/logos"
import { tx, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useAutoStep } from "./use-auto-step"

/*
 * «من يغذّي من»: the whole MockHub loop on the About page. Eight stations on a
 * ring, each taking from the one before and giving to the next. The arcs carry
 * what moves (ink: the student goes forward, green: what the company says
 * comes back, navy: what MockHub suggests reaches the university).
 */

type Station = { title: Txt; line: Txt; Icon: React.ComponentType<{ className?: string }>; tone: "paper" | "ink" | "sand" }
const STATIONS: Station[] = [
  { title: { ar: "الجامعة", en: "The university" }, line: { ar: "تقبل الطالب بإيميله الجامعي، فيصير موثّقاً من أول يوم", en: "Accepts the student by university email, so they're verified from day one" }, Icon: GraduationCap, tone: "paper" },
  { title: { ar: "سيرة موك هب", en: "MockHub Seerah" }, line: { ar: "بطاقة يلمسها الطالب على ستاند موك هب في يوم المهنة", en: "A card the student taps on the MockHub Stand at the careers day" }, Icon: SeerahMark, tone: "paper" },
  { title: { ar: "وظائف موك هب", en: "MockHub Jobs" }, line: { ar: "تحوّل اللمسة إلى ملف وسيرة موثّقة، وتطابقها مع الوظائف", en: "Turns the tap into a verified profile and CV, and matches it to jobs" }, Icon: JobsMark, tone: "ink" },
  { title: { ar: "الشركة", en: "The company" }, line: { ar: "تستلم السِّيَر مرتبة: «التقيناه في يوم المهنة · طالب موثّق»", en: "Gets the CVs in order: “Met at the careers day · verified student”" }, Icon: Building2, tone: "paper" },
  { title: { ar: "التدريب", en: "The co-op" }, line: { ar: "المشرف في الشركة يقيّم المتدرب كل أسبوع على مهارات تخصصه", en: "The workplace supervisor rates the trainee each week on the skills of their major" }, Icon: HardHat, tone: "paper" },
  { title: { ar: "موك هب تقرأ النمط", en: "MockHub reads the pattern" }, line: { ar: "حين يضعف عشرة متدربين أو أكثر من القسم نفسه في المهارة نفسها", en: "When ten or more trainees from one department are weak in the same skill" }, Icon: BarChart3, tone: "sand" },
  { title: { ar: "توصية مقرر", en: "A course suggestion" }, line: { ar: "تقترح موك هب مقرراً، بشرط أن يوافق مخرجات التخصص", en: "MockHub suggests a course, only if it fits the major's outcomes" }, Icon: PlusCircle, tone: "sand" },
  { title: { ar: "القسم يحدّث خطته", en: "The department updates its plan" }, line: { ar: "يضيف المقرر، فتدخل الدفعة التالية السوق أقوى", en: "Adds the course, so the next class enters the market stronger" }, Icon: ClipboardCheck, tone: "paper" },
]
const MOVES: Txt[] = [
  { ar: "ملف موثّق", en: "Verified profile" },
  { ar: "لمسة بطاقة", en: "A card tap" },
  { ar: "سِيَر مرتبة", en: "Ranked CVs" },
  { ar: "متدرب", en: "A trainee" },
  { ar: "تقييمات أسبوعية", en: "Weekly ratings" },
  { ar: "فجوة مثبتة", en: "A proven gap" },
  { ar: "مقترح مقرر", en: "A course proposal" },
  { ar: "دفعة أقوى", en: "A stronger class" },
]
const R = 37 // ring radius in % of the square
const ang = (i: number) => ((-90 + i * 45) * Math.PI) / 180
const pos = (i: number, r = R) => [50 + r * Math.cos(ang(i)), 50 + r * Math.sin(ang(i))]
const arcColor = (i: number) => (i === 4 || i === 5 ? "#5B8A66" : i === 6 || i === 7 ? "#3A4560" : "var(--foreground)")
const hex = "[clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"

export function EcoLoop({ className }: { className?: string }) {
  const lang = useLang()
  const [i, setI, ref] = useAutoStep(STATIONS.length, 4500, 0)
  const flip = lang === "en" // the ring runs anticlockwise in English so it reads left to right at the top
  const P = (k: number, r = R) => { const [x, y] = pos(k, r); return [flip ? 100 - x : x, y] }
  const s = STATIONS[i]
  return (
    <div ref={ref} className={cn("grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center", className)}>
      <div className="relative mx-auto aspect-square w-full max-w-[44rem]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            {[0, 1, 2].map((k) => (
              <marker key={k} id={`eco-ah-${k}`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                <path d="M0 0L6 3L0 6z" fill={["var(--foreground)", "#5B8A66", "#3A4560"][k]} />
              </marker>
            ))}
          </defs>
          {STATIONS.map((_, k) => {
            const a0 = ang(k) + 0.33, a1 = ang(k + 1) - 0.33
            let p0 = [50 + R * Math.cos(a0), 50 + R * Math.sin(a0)], p1 = [50 + R * Math.cos(a1), 50 + R * Math.sin(a1)]
            if (flip) { p0 = [100 - p0[0], p0[1]]; p1 = [100 - p1[0], p1[1]] }
            const m = k === 4 || k === 5 ? 1 : k === 6 || k === 7 ? 2 : 0
            return <path key={k} d={`M${p0[0]} ${p0[1]} A ${R} ${R} 0 0 ${flip ? 0 : 1} ${p1[0]} ${p1[1]}`} fill="none" stroke={arcColor(k)} strokeWidth={k === i ? 0.55 : 0.3} markerEnd={`url(#eco-ah-${m})`} />
          })}
        </svg>
        {/* what moves along each arc */}
        {MOVES.map((m, k) => {
          const [x, y] = P(k + 0.5, R + 11)
          return <span key={m.en} className="absolute hidden -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-xs text-muted-foreground md:block" style={{ left: `${x}%`, top: `${y}%` }}>{tx(lang, m)}</span>
        })}
        {/* the centre: what the loop means, or the chosen station on phones */}
        <div className="absolute inset-[27%] flex flex-col items-center justify-center gap-2 text-center">
          <GroupMark className="hidden size-12 md:block" aria-hidden />
          <p className="hidden text-lg font-semibold md:block">{tx(lang, { ar: "كل شيء يُسجَّل مرة واحدة", en: "Everything is recorded once" })}</p>
          <p className="hidden text-sm leading-relaxed text-muted-foreground md:block">{tx(lang, { ar: "ثم يقرؤه ثلاثة: الطالب يرى طريقه، والشركة ترى من أين يأتي أفضل متدربيها، والجامعة ترى أين يعمل طلابها وما ينقصهم.", en: "Then three read it: the student sees their path, the company sees where its best trainees come from, and the university sees where its students work and what they lack." })}</p>
          <div key={i} className="flex flex-col items-center gap-1 motion-safe:animate-in motion-safe:fade-in md:hidden" aria-live="polite">
            <span className="text-xs tabular text-muted-foreground">{i + 1} / 8</span>
            <p className="font-semibold leading-tight">{tx(lang, s.title)}</p>
            <p className="text-[0.8125rem] leading-snug text-muted-foreground">{tx(lang, s.line)}</p>
          </div>
        </div>
        {STATIONS.map((st, k) => {
          const [x, y] = P(k)
          const on = k === i
          return (
            <button
              key={st.title.en}
              type="button"
              onClick={() => setI(k)}
              aria-pressed={on}
              className={cn("absolute flex aspect-[196/214] w-[20%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 px-[1%] text-center transition-transform md:w-[22%]", hex,
                st.tone === "ink" ? "bg-[#1F1D1A] text-[#F5F2EC]" : st.tone === "sand" ? "bg-sand-soft" : "bg-card",
                on && "scale-[1.06]")}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              {/* the hexagon's edge, drawn inside so clip-path doesn't cut it */}
              <svg viewBox="0 0 196 214" className="pointer-events-none absolute inset-0 size-full" aria-hidden><polygon points="98,1.5 194.5,54 194.5,160 98,212.5 1.5,160 1.5,54" fill="none" stroke={on ? "var(--foreground)" : st.tone === "ink" ? "none" : "var(--border)"} strokeWidth={on ? 3 : 2} /></svg>
              <span className="text-[0.65rem] tabular opacity-60">{k + 1}</span>
              <st.Icon className="size-4 md:size-5" aria-hidden />
              <span className="text-[0.62rem] font-semibold leading-tight sm:text-xs md:text-sm">{tx(lang, st.title)}</span>
              <span className={cn("hidden text-[0.7rem] leading-snug", lang === "ar" && "lg:block", st.tone === "ink" ? "text-[#C9C2B6]" : "text-muted-foreground")}>{tx(lang, st.line)}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <h3 className="font-semibold">{tx(lang, { ar: "ثلاث قواعد تحمي الحلقة", en: "Three rules protect the loop" })}</h3>
          <ol className="flex flex-col gap-3">
            {[
              [{ ar: "لا رقم أقل من عشرة.", en: "No figure below ten." }, { ar: "لا تظهر فجوة ولا تُقترح توصية إلا إذا كان وراءها عشرة متدربين أو أكثر، فلا يُعرف أحد بعينه.", en: "No gap shows and no suggestion is made unless ten or more trainees are behind it, so no one can be singled out." }],
              [{ ar: "التوصية تطابق التخصص.", en: "Suggestions fit the major." }, { ar: "لا يُقترح مقرر إلا إذا وافق مخرجات تعلم البرنامج وتخصص الطلاب، والقرار للقسم.", en: "A course is only suggested if it fits the programme's learning outcomes and the students' major. The department decides." }],
              [{ ar: "البيانات داخل المملكة.", en: "Data stays in the Kingdom." }, { ar: "السِّيَر والتقييمات والرسائل محفوظة على خوادم في السعودية.", en: "CVs, ratings and messages are kept on servers in Saudi Arabia." }],
            ].map(([a, b], k) => (
              <li key={k} className="flex gap-3 leading-relaxed">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sand-soft text-sm tabular">{k + 1}</span>
                <span><b className="font-semibold">{tx(lang, a as Txt)}</b> <span className="text-muted-foreground">{tx(lang, b as Txt)}</span></span>
              </li>
            ))}
          </ol>
        </div>
        <div className="flex flex-col gap-4 border-t pt-6">
          <h3 className="font-semibold">{tx(lang, { ar: "فرعان يخرجان من الحلقة ويعودان إليها", en: "Two branches leave the loop and come back" })}</h3>
          <div className="flex gap-3">
            <IncubatorMark className="size-9 shrink-0" aria-hidden />
            <p className="leading-relaxed"><b className="font-semibold">{tx(lang, { ar: "حاضنة موك هب الرقمية", en: "MockHub Digital Incubator" })}</b><br /><span className="text-muted-foreground">{tx(lang, { ar: "تأخذ من الجامعة بحثاً أو طالباً بفكرة، وتعيده إلى الحلقة شركة ناشئة توظّف.", en: "Takes research or a student with an idea from the university, and returns it to the loop as a startup that hires." })}</span></p>
          </div>
          <div className="flex gap-3">
            <RihlatiMark className="size-9 shrink-0" aria-hidden />
            <p className="leading-relaxed"><b className="font-semibold">{tx(lang, { ar: "رحلاتي", en: "Rihlati" })}</b><br /><span className="text-muted-foreground">{tx(lang, { ar: "تخرّجت من الحاضنة وموك هب شريك فيها بنسبة 50%. توظّف خريجي السياحة والتراث، وتستضيف الزوار في أيام المهنة.", en: "Graduated from the incubator, with MockHub as a 50% partner. It hires tourism and heritage graduates, and hosts visitors at careers days." })}</span></p>
          </div>
        </div>
        <ul className="flex flex-col gap-2 border-t pt-6 text-sm text-muted-foreground">
          {[["var(--foreground)", { ar: "الطالب وسيرته يتقدمان", en: "The student and their CV move forward" }], ["#5B8A66", { ar: "ما تقوله الشركة يعود", en: "What the company says comes back" }], ["#3A4560", { ar: "ما تقترحه موك هب يصل إلى الجامعة", en: "What MockHub suggests reaches the university" }]].map(([c, t]) => (
            <li key={(t as Txt).en} className="flex items-center gap-3"><span className="h-0.5 w-8 rounded-full" style={{ background: c as string }} />{tx(lang, t as Txt)}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

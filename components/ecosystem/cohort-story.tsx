"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { useLang } from "@/components/providers/lang"
import { JobsMark } from "@/components/brand/logos"
import { STORY_STEPS } from "@/lib/data/ecosystem"
import { num, tx, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useAutoStep } from "./use-auto-step"

/*
 * «دفعة واحدة من البداية إلى النهاية»: Hessa's co-op in eight steps, from a card
 * tap at the careers day to a course in the next class's plan. Times are
 * relative (day one, week 8…), never dates. Each step shows the real screen it
 * happens on, small.
 */

type Tone = "sand" | "green" | "red" | "navy"
function Chip({ children, tone = "sand" }: { children: React.ReactNode; tone?: Tone }) {
  const c = {
    sand: "bg-sand-soft text-ink-soft",
    green: "bg-success-soft text-success",
    red: "bg-destructive-soft text-destructive",
    navy: "bg-[#E1E4EC] text-[#2A3349] dark:bg-[#3A4560]/40 dark:text-[#D5DAE8]",
  }[tone]
  return <span className={cn("inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-xs", c)}>{children}</span>
}
const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => <div className={cn("rounded-3xl border bg-card p-5 md:p-6", className)}>{children}</div>
const Avatar = ({ t }: { t: string }) => <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sand-soft text-xs font-semibold">{t}</span>
const Dots = ({ n }: { n: number }) => (
  <span className="flex gap-1" aria-label={`${n}/5`}>
    {[1, 2, 3, 4, 5].map((k) => <span key={k} className={cn("size-2.5 rounded-full", k <= n ? (n <= 2 ? "bg-destructive" : "bg-foreground") : "bg-muted")} />)}
  </span>
)
const Bar = ({ pct, tone = "ink", h = "h-2" }: { pct: number; tone?: "ink" | "red" | "soft"; h?: string }) => (
  <span className={cn("block overflow-hidden rounded-full bg-muted", h)}><span className={cn("block h-full rounded-full", tone === "red" ? "bg-destructive" : tone === "soft" ? "bg-stone/50" : "bg-foreground")} style={{ width: `${pct}%` }} /></span>
)

function Visual({ i, lang }: { i: number; lang: Lang }) {
  const T = (t: Txt) => tx(lang, t)
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en)
  switch (i) {
    case 0:
      return (
        <div className="overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/scenes/careers-day.svg" alt={L("حصة تلمس بطاقة سيرة على ستاند موك هب في جناح نماء الرقمية", "Hessa taps a Seerah card on the MockHub Stand at Namaa Digital's booth")} width={860} height={560} className="block h-auto w-full" />
        </div>
      )
    case 1: {
      const row = (av: string, name: Txt, uni: Txt, tags: React.ReactNode, fit: number, hi = false) => (
        <div className={cn("flex items-center gap-3 rounded-2xl border p-3", hi ? "border-sand bg-sand-soft/50" : "border-transparent")}>
          <Avatar t={av} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-semibold">{T(name)}</span>
            <span className="truncate text-xs text-muted-foreground">{T(uni)}</span>
            <span className="flex flex-wrap gap-1.5">{tags}</span>
          </div>
          <span className="flex flex-col items-end text-end"><span className="text-lg font-semibold tabular">{num(lang, fit)}%</span><span className="text-[0.7rem] text-muted-foreground">{L("ملاءمة", "Fit")}</span></span>
        </div>
      )
      const met = <Chip>{L("التقيناه في يوم المهنة", "Met at the careers day")}</Chip>
      return (
        <Card>
          <span className="text-xs text-muted-foreground">{L("نماء الرقمية · المتقدمون", "Namaa Digital · Applicants")}</span>
          <p className="text-lg font-semibold">{L("محلل بيانات، تدريب تعاوني", "Data analyst, co-op")}</p>
          <p className="mb-3 text-sm text-muted-foreground">{L("41 طالباً لمسوا بطاقاتهم في الجناح اليوم", "41 students tapped their cards at the booth today")}</p>
          <div className="flex flex-col gap-1">
            {row(L("حن", "HA"), { ar: "حصة النعيم", en: "Hessa Alnaim" }, { ar: "نظم المعلومات · جامعة الإمام عبدالرحمن", en: "Information systems · Imam Abdulrahman University" }, <>{met}<Chip tone="green">{L("موثّقة", "Verified")}</Chip><Chip>SQL</Chip><Chip>Power BI</Chip></>, 86, true)}
            {row(L("رخ", "RK"), { ar: "ريان الخالدي", en: "Rayan Alkhalidi" }, { ar: "علوم الحاسب · جامعة الإمام عبدالرحمن", en: "Computer science · Imam Abdulrahman University" }, <>{met}<Chip tone="green">{L("موثّق", "Verified")}</Chip></>, 78)}
            {row(L("مق", "MQ"), { ar: "منيرة القحطاني", en: "Muneera Alqahtani" }, { ar: "نظم المعلومات · جامعة الملك فهد", en: "Information systems · KFUPM" }, <>{met}<Chip tone="green">{L("موثّقة", "Verified")}</Chip></>, 71)}
          </div>
        </Card>
      )
    }
    case 2:
      return (
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_14rem]">
          <Card>
            <span className="text-xs text-muted-foreground">{L("ملف التدريب التعاوني · حصة النعيم", "Co-op file · Hessa Alnaim")}</span>
            <p className="mb-2 text-lg font-semibold">{L("نماء الرقمية · 28 أسبوعاً", "Namaa Digital · 28 weeks")}</p>
            {[
              [7, "green", L("بناء تقرير المؤشرات الشهري في Power BI", "Built the monthly KPI report in Power BI"), 40],
              [6, "green", L("تنظيف بيانات العملاء وتوحيد الحقول", "Cleaned customer data and unified fields"), 38],
              [5, "red", L("أعيد: أضف ما أنجزته بالأرقام", "Returned: add what you achieved in numbers"), 32],
            ].map(([w, tone, t, h]) => (
              <div key={w as number} className="flex items-center gap-3 border-t py-2.5 text-sm">
                <span className="w-16 shrink-0 text-muted-foreground">{L(`الأسبوع ${w}`, `Week ${w}`)}</span>
                <span className="min-w-0 flex-1">{t}</span>
                <span className="hidden tabular text-muted-foreground sm:inline">{L(`${h} س`, `${h} h`)}</span>
                <Chip tone={tone as Tone}>{tone === "green" ? L("معتمد", "Approved") : L("أعيد", "Returned")}</Chip>
              </div>
            ))}
          </Card>
          <div className="flex flex-col gap-4">
            <Card>
              <span className="text-xs text-muted-foreground">{L("الساعات المعتمدة", "Approved hours")}</span>
              <p className="text-2xl font-semibold tabular">248 <span className="text-sm font-normal text-muted-foreground">{L("من 840", "of 840")}</span></p>
              <div className="mt-2"><Bar pct={30} /></div>
            </Card>
            <Card className="flex flex-col gap-2 text-sm">
              <span><b className="font-semibold">{L("د. أحمد البوعينين", "Dr. Ahmed Albuainain")}</b><br /><span className="text-muted-foreground">{L("المشرف الأكاديمي", "Academic supervisor")}</span></span>
              <span><b className="font-semibold">{L("م. سلطان الدوسري", "Eng. Sultan Aldossary")}</b><br /><span className="text-muted-foreground">{L("مشرف جهة التدريب", "Workplace supervisor")}</span></span>
            </Card>
          </div>
        </div>
      )
    case 3:
      return (
        <Card>
          <span className="text-xs text-muted-foreground">{L("تقييم منتصف التدريب · م. سلطان الدوسري", "Mid-term rating · Eng. Sultan Aldossary")}</span>
          <p className="mb-2 text-lg font-semibold">{L("حصة النعيم · الأسبوع 8", "Hessa Alnaim · Week 8")}</p>
          {[
            [L("Power BI ولوحات المؤشرات", "Power BI and dashboards"), 5],
            [L("SQL والاستعلامات", "SQL and queries"), 4],
            [L("تنظيف البيانات", "Data cleaning"), 4],
            [L("نمذجة البيانات وتصميم قواعدها", "Data modelling and database design"), 2],
            [L("عرض النتائج على الفريق", "Presenting results to the team"), 4],
          ].map(([t, n]) => (
            <div key={t as string} className="flex items-center gap-3 border-t py-2.5 text-sm">
              <span className="flex-1">{t}</span><Dots n={n as number} /><span className="w-8 text-end tabular text-muted-foreground">{n}/5</span>
            </div>
          ))}
          <p className="mt-3 rounded-2xl bg-muted p-3.5 text-sm leading-relaxed">{L("«سريعة في التعلم ودقيقة في التقارير. أقترح أن تتدرب أكثر على تصميم قواعد البيانات.»", "“Quick to learn and precise in reports. I suggest more practice on database design.”")}</p>
        </Card>
      )
    case 4:
      return (
        <Card>
          <span className="text-xs text-muted-foreground">{L("ما تراه موك هب · متدربو نظم المعلومات، هذا الفصل", "What MockHub sees · Information systems trainees, this term")}</span>
          <p className="mb-3 text-lg font-semibold">{L("مهارة واحدة تتكرر ضعيفة", "One skill keeps coming up weak")}</p>
          {[
            [L("Power BI ولوحات المؤشرات", "Power BI and dashboards"), 4.3, 3.9],
            [L("SQL والاستعلامات", "SQL and queries"), 3.8, 3.7],
            [L("نمذجة البيانات", "Data modelling"), 2.4, 3.5, true],
            [L("عرض النتائج", "Presenting results"), 3.7, 3.6],
          ].map(([t, a, b, low]) => (
            <div key={t as string} className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_2.5rem] items-center gap-3 py-1.5 text-sm">
              <span className={cn(low ? "font-semibold" : "")}>{t}</span>
              <span className="flex flex-col gap-1"><Bar pct={((a as number) / 5) * 100} tone={low ? "red" : "ink"} /><Bar pct={((b as number) / 5) * 100} tone="soft" h="h-1.5" /></span>
              <span className={cn("text-end tabular", low && "font-semibold text-destructive")}>{(a as number).toFixed(1)}</span>
            </div>
          ))}
          <p className="mt-3 rounded-2xl bg-sand-soft p-3.5 text-sm leading-relaxed"><b className="font-semibold">{L("ماذا يعني هذا؟", "What does this mean?")}</b> {L("9 من 14 تقييماً وضعتها في 2 من 5 أو أقل، من ست شركات مختلفة. نمط في الدفعة، لا ملاحظة شركة واحدة.", "9 of 14 ratings put it at 2 of 5 or lower, from six different companies. A pattern in the class, not one company's note.")}</p>
        </Card>
      )
    case 5:
      return (
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-muted-foreground">{L("توصية إلى قسم نظم المعلومات", "Suggestion to the information systems department")}</span>
              <p className="text-lg font-semibold">{L("مقرر مقترح: نمذجة البيانات للأعمال", "Suggested course: Data modelling for business")}</p>
              <p className="text-sm text-muted-foreground">{L("اختياري · 3 ساعات · المستوى السادس", "Elective · 3 hours · Level 6")}</p>
            </div>
            <svg viewBox="0 0 54 54" className="size-11 shrink-0" aria-hidden><polygon points="27,3 48,15 48,39 27,51 6,39 6,15" fill="#3A4560" /><path d="M19 27h16M27 19v16" stroke="#F5F2EC" strokeWidth="4" strokeLinecap="round" /></svg>
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-sm leading-relaxed">
            {[L("يوافق مخرج التعلم الرابع في خطة نظم المعلومات", "Fits learning outcome 4 of the information systems plan"), L("مطلوب في 27 فرصة مفتوحة الآن لهذا التخصص", "Asked for in 27 open roles for this major"), L("ثلاث شركات تعرض مشاريع تطبيقية للمقرر", "Three companies offer applied projects for it")].map((t) => (
              <li key={t} className="flex gap-2"><span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-white"><Check className="size-3" strokeWidth={3} aria-hidden /></span>{t}</li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-sm text-background">{L("عرضها على مجلس القسم", "Take it to the council")}</span>
            <span className="inline-flex h-9 items-center rounded-full border px-4 text-sm">{L("ليست مناسبة الآن", "Not right now")}</span>
          </div>
        </Card>
      )
    case 6:
      return (
        <Card>
          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-xs text-muted-foreground">{L("خطة نظم المعلومات · المستوى السادس", "Information systems plan · Level 6")}</span>
              <p className="text-lg font-semibold">{L("القسم يعرض المقرر على مجلسه", "The department takes it to council")}</p>
            </div>
            <Chip tone="navy">{L("يبدأ الفصل القادم", "Starts next term")}</Chip>
          </div>
          {[["IS 361", L("إدارة قواعد البيانات", "Database management")], ["IS 365", L("تحليل الأنظمة وتصميمها", "Systems analysis and design")], ["IS 368", L("نمذجة البيانات للأعمال", "Data modelling for business"), true], ["IS 372", L("ذكاء الأعمال", "Business intelligence")]].map(([c, t, hi]) => (
            <div key={c as string} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm", hi && "bg-[#E1E4EC] dark:bg-[#3A4560]/40")}>
              <span className="w-16 tabular text-muted-foreground">{c}</span><span className={cn("flex-1", hi && "font-semibold")}>{t}</span>{hi && <Chip tone="navy">{L("مقترح من موك هب", "Suggested by MockHub")}</Chip>}
            </div>
          ))}
          <p className="mt-3 rounded-2xl bg-muted p-3.5 text-sm leading-relaxed"><b className="font-semibold">{L("والطالبة الآن؟", "And Hessa, now?")}</b> {L("تظهر لها دورة قصيرة في نمذجة البيانات في ملفها.", "A short data modelling course appears in her profile.")}</p>
        </Card>
      )
    default:
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <span className="flex items-center gap-2 text-xs text-muted-foreground"><span className="flex size-6 items-center justify-center rounded-full bg-success text-white"><Check className="size-3.5" strokeWidth={3} aria-hidden /></span>{L("نماء الرقمية · بعد التدريب", "Namaa Digital · after the co-op")}</span>
            <p className="mt-2 text-lg font-semibold">{L("عرض وظيفي لحصة", "A job offer for Hessa")}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{L("محللة بيانات، دوام كامل. حين تضغط الشركة «تم التوظيف» يصل السجل إلى الجامعة وحده.", "Data analyst, full time. When the company marks her hired, the record reaches the university by itself.")}</p>
            <div className="mt-3 flex flex-wrap gap-1.5"><Chip tone="green">{L("يُحسب في نسبة التوظيف", "Counts in the employment rate")}</Chip><Chip tone="green">{L("في مجال التخصص", "In her field")}</Chip></div>
          </Card>
          <Card>
            <span className="text-xs text-muted-foreground">{L("جامعة الإمام عبدالرحمن · مؤشرات القسم", "Imam Abdulrahman University · department figures")}</span>
            <p className="mt-2 text-lg font-semibold">{L("ما يتغير عند الجامعة", "What changes for the university")}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{L("يرتفع التوظيف في التخصص، وتُقارن تقييمات الدفعة القادمة بهذه الدفعة.", "Employment in the major rises, and the next class's ratings are compared with this one's.")}</p>
          </Card>
          <div className="flex items-center gap-4 rounded-3xl bg-foreground p-5 text-background md:col-span-2">
            <JobsMark className="size-9 shrink-0" />
            <p className="leading-relaxed">{L("وهكذا تُغلق الحلقة: لمسة بطاقة في يوم المهنة صارت وظيفة لحصة، ومقرراً لمن يأتي بعدها، ومؤشراً تقدّمه الجامعة في تصنيفها.", "And so the loop closes: a card tap at the careers day became a job for Hessa, a course for those after her, and a figure the university shows in its ranking.")}</p>
          </div>
        </div>
      )
  }
}

export function CohortStory({ className }: { className?: string }) {
  const lang = useLang()
  const [i, setI, ref] = useAutoStep(STORY_STEPS.length, 7000, 0)
  const s = STORY_STEPS[i]
  const Prev = lang === "ar" ? ArrowRight : ArrowLeft
  const Next = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <div ref={ref} className={cn("flex flex-col gap-8", className)}>
      <div className="grid gap-6 lg:min-h-[30rem] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-12">
        <div key={`t${i}`} className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
          <span className="text-sm text-muted-foreground">{tx(lang, s.when)} · {tx(lang, s.kicker)}</span>
          <h3 className="text-2xl font-semibold leading-tight md:text-3xl">{tx(lang, s.title)}</h3>
          <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, s.text)}</p>
          <div className="mt-2 flex items-center gap-2">
            <button type="button" onClick={() => setI((i + STORY_STEPS.length - 1) % STORY_STEPS.length)} className="flex size-11 items-center justify-center rounded-full border bg-card hover:border-stone" aria-label={tx(lang, { ar: "الخطوة السابقة", en: "Previous step" })}><Prev className="size-4" /></button>
            <button type="button" onClick={() => setI((i + 1) % STORY_STEPS.length)} className="flex size-11 items-center justify-center rounded-full bg-foreground text-background" aria-label={tx(lang, { ar: "الخطوة التالية", en: "Next step" })}><Next className="size-4" /></button>
            <span className="ms-2 text-sm tabular text-muted-foreground">{tx(lang, { ar: `${i + 1} من ${STORY_STEPS.length}`, en: `${i + 1} of ${STORY_STEPS.length}` })}</span>
          </div>
        </div>
        <div key={`v${i}`} className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
          <Visual i={i} lang={lang} />
        </div>
      </div>
      {/* The timeline: every step, relative times only */}
      <ol className="flex snap-x gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-8 md:overflow-visible">
        {STORY_STEPS.map((st, k) => (
          <li key={st.title.en} className="w-32 shrink-0 snap-start md:w-auto">
            <button type="button" onClick={() => setI(k)} aria-current={k === i ? "step" : undefined} className="flex w-full flex-col gap-1 pt-3 text-start">
              <span className={cn("h-0.5 w-full rounded-full transition-colors", k <= i ? "bg-foreground" : "bg-border")} />
              <span className="text-xs text-muted-foreground">{tx(lang, st.when)}</span>
              <span className={cn("text-sm", k === i ? "font-semibold" : "text-ink-soft")}>{tx(lang, st.kicker)}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

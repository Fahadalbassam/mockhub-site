"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, Check, History, Minus, Pencil, Plus, RotateCcw, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { SelectField } from "@/components/ui/select-field"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { SlidingNumber } from "@/components/animate-ui/primitives/texts/sliding-number"
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { JobRow, matchFor } from "@/components/jobs/job-row"
import { TierBar, TierMeaning, yearsUnit } from "@/components/education/quick-value"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { CITIES, JOBS, MARKET_SOURCE, marketValue, MV_FIELDS, VISION_FIT, visionMatch, gpaShare, type MvAnswers } from "@/lib/data"
import { bandFor, BAND_YEAR, FULL_FACTORS, tierIndexOf, VALUE_TIERS, VISION_SKILLS, WHAT_IF_CERTS } from "@/lib/data/education"
import { num, sar, sarRange, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useBands } from "@/lib/bands"

type Answers = Partial<MvAnswers>
type Report = { answers: Answers; history: { at: number; mid: number; min: number; max: number }[] }

const DEGREES: { id: MvAnswers["degree"]; label: Txt }[] = [
  { id: "diploma", label: { ar: "دبلوم", en: "Diploma" } },
  { id: "bachelor", label: { ar: "بكالوريوس", en: "Bachelor's" } },
  { id: "master", label: { ar: "ماجستير", en: "Master's" } },
  { id: "phd", label: { ar: "دكتوراه", en: "PhD" } },
]
const TIERS: { id: MvAnswers["tier"]; label: Txt; hint: Txt }[] = [
  { id: "a", label: { ar: "تصنيف مرتفع", en: "Highly ranked" }, hint: { ar: "مثل جامعة الملك فهد وجامعة الملك سعود", en: "Such as KFUPM and KSU" } },
  { id: "b", label: { ar: "تصنيف متوسط", en: "Mid-ranked" }, hint: { ar: "معظم الجامعات الحكومية", en: "Most public universities" } },
  { id: "c", label: { ar: "غير مصنّفة", en: "Unranked" }, hint: { ar: "الكليات والجامعات الأحدث", en: "Colleges and newer universities" } },
]
const CITY_IDS = ["riyadh", "jeddah", "dammam", "khobar", "dhahran", "ahsa", "makkah", "madinah"] as const

const STEPS = ["field", "degree", "tier", "city", "years", "certs", "gpa", "vision"] as const
type StepId = (typeof STEPS)[number]

const TITLES: Record<StepId, Txt> = {
  field: { ar: "في أي مجال تعمل؟", en: "Which field do you work in?" },
  degree: { ar: "ما أعلى مؤهل لديك؟", en: "What's your highest qualification?" },
  tier: { ar: "ما تصنيف جامعتك؟", en: "How is your university ranked?" },
  city: { ar: "في أي مدينة تعمل أو تريد العمل؟", en: "Which city do you work in, or want to?" },
  years: { ar: "كم سنة خبرة لديك؟", en: "How many years of experience?" },
  certs: { ar: "كم شهادة مهنية معتمدة لديك؟", en: "How many professional certificates?" },
  gpa: { ar: "ما معدلك التراكمي؟", en: "What's your GPA?" },
  vision: { ar: "أي مهارات طبّقتها في مشاريع رؤية 2030؟", en: "Which skills have you applied on Vision 2030 projects?" },
}

/** Why each question matters, under it (years, GPA and Vision skills carry their own notes). */
const WHY: Partial<Record<StepId, Txt>> = {
  field: { ar: "المجال يحدد نقطة البداية: أعلى المجالات أجراً يزيد على أدناها بأكثر من 60%.", en: "Your field sets the starting point: the best-paid field pays over 60% more than the lowest." },
  degree: { ar: "الماجستير يضيف نحو 15% في المتوسط، والدكتوراه أكثر في البحث والتعليم.", en: "A master's adds about 15% on average; a PhD more in research and teaching." },
  tier: { ar: "جامعة مرتفعة التصنيف تضيف نحو 7% إلى التقدير، وغير المصنّفة تنقص منه قليلاً.", en: "A highly ranked university adds about 7%; an unranked one takes a little off." },
  city: { ar: "الرواتب تختلف بين المدن بسبب القطاعات فيها وتكلفة المعيشة.", en: "Pay differs between cities with their industries and living costs." },
  years: { ar: "سنوات العمل في المجال نفسه تُحسب كاملة. حتى 15 سنة يتغير التقدير.", en: "Years in the same field count in full. The estimate moves up to 15 years." },
  certs: { ar: "الشهادات المعتمدة المطلوبة في مجالك، لا الدورات القصيرة.", en: "Accredited certificates your field asks for, not short courses." },
}

/** Answers the quick estimate on /market-value sends over (?from=calc). */
function fromCalc(): Answers | null {
  if (typeof window === "undefined") return null
  const p = new URLSearchParams(window.location.search)
  if (p.get("from") !== "calc") return null
  const d = p.get("d") as MvAnswers["degree"] | null
  const r = p.get("r")
  const y = Number(p.get("y"))
  const c = Number(p.get("c"))
  const out: Answers = {}
  if (d && DEGREES.some((x) => x.id === d)) out.degree = d
  if (r) out.tier = r === "high" ? "a" : r === "unranked" ? "c" : "b"
  if (Number.isFinite(y) && p.has("y")) out.years = Math.min(15, Math.max(0, Math.round(y)))
  if (Number.isFinite(c) && p.has("c")) out.certs = Math.min(3, Math.max(0, Math.round(c)))
  return out
}

function Choice({ on, onClick, children, hint }: { on: boolean; onClick: () => void; children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick} className={cn("flex min-h-12 flex-col justify-center gap-0.5 rounded-2xl border px-4 py-2.5 text-start transition-colors", on ? "border-foreground bg-secondary-soft" : "bg-card hover:border-stone")}>
      <span className="font-medium">{children}</span>
      {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
    </button>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.95rem] transition-colors", on ? "border-foreground bg-foreground text-background" : "bg-card hover:border-stone")}>
      {on && <Check className="size-4" aria-hidden />}
      {children}
    </button>
  )
}

function Stepper({ value, onChange, min = 0, max = 10 }: { value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  const tr = useT()
  return (
    <div className="flex items-center gap-4">
      <Button variant="outline" size="icon" className="size-12 rounded-full" onClick={() => onChange(Math.max(min, value - 1))} aria-label={tr({ ar: "أقل", en: "Fewer" })}><Minus /></Button>
      <span className="w-16 text-center text-4xl font-semibold tabular">{value}</span>
      <Button variant="outline" size="icon" className="size-12 rounded-full" onClick={() => onChange(Math.min(max, value + 1))} aria-label={tr({ ar: "أكثر", en: "More" })}><Plus /></Button>
    </div>
  )
}

/** GPA: a scale out of 5 or 4, or "prefer not to say". */
function GpaInput({ a, set }: { a: Answers; set: (p: Answers) => void }) {
  const tr = useT()
  const lang = useLang()
  const scale = a.gpaScale ?? 5
  const withheld = a.gpa === null
  const value = a.gpa ?? (scale === 5 ? 4 : 3.2)
  return (
    <div className="flex flex-col gap-5">
      <div role="radiogroup" aria-label={tr({ ar: "مقياس المعدل", en: "GPA scale" })} className="flex gap-2">
        {([5, 4] as const).map((s) => (
          <Chip key={s} on={scale === s && !withheld} onClick={() => set({ gpaScale: s, gpa: Math.min(s, a.gpa ?? (s === 5 ? 4 : 3.2)) })}>{tr({ ar: `من ${s}`, en: `Out of ${s}` })}</Chip>
        ))}
        <Chip on={withheld} onClick={() => set({ gpa: null })}>{tr({ ar: "أفضّل عدم الإفصاح", en: "Prefer not to say" })}</Chip>
      </div>
      {!withheld && (
        <div className="flex flex-col gap-3">
          <span className="self-start text-5xl font-semibold tabular" dir="ltr">{num(lang, Math.round(value * 100) / 100)}<span className="ms-2 text-lg font-normal text-muted-foreground">/ {scale}</span></span>
          <Slider min={scale === 5 ? 2 : 1.5} max={scale} step={0.05} value={[value]} onValueChange={(val) => set({ gpa: Math.round((Array.isArray(val) ? val[0] : (val as number)) * 100) / 100, gpaScale: scale })} aria-label={tr(TITLES.gpa)} />
        </div>
      )}
      <p className="text-sm text-muted-foreground">{tr({ ar: "يؤثر المعدل أكثر في أول ثلاث سنوات بعد التخرج، ولا تراه أي جهة.", en: "GPA counts most in the first three years after graduating, and no employer sees it." })}</p>
    </div>
  )
}

function VisionInput({ a, set }: { a: Answers; set: (p: Answers) => void }) {
  const tr = useT()
  const picked = a.vision ?? []
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {VISION_SKILLS.map((s) => {
          const on = picked.includes(s.id)
          return <Chip key={s.id} on={on} onClick={() => set({ vision: on ? picked.filter((x) => x !== s.id) : [...picked, s.id] })}>{tr(s.label)}</Chip>
        })}
      </div>
      <p className="text-sm text-muted-foreground">{tr({ ar: "اختر ما طبّقته فعلاً في مشروع، لا ما درسته فقط. يمكنك ألا تختار شيئاً.", en: "Pick what you've actually applied on a project, not only studied. You can leave it empty." })}</p>
    </div>
  )
}

/** The range bar: wide and soft at first, narrow and dark as answers come in. */
function RangeBar({ min, max, known }: { min: number; max: number; known: number }) {
  const lo = 4000, hi = 32000
  const pct = (v: number) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100))
  return (
    <div className="relative h-3 w-full rounded-full bg-muted" aria-hidden>
      <div
        className="absolute inset-y-0 rounded-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ insetInlineStart: `${pct(min)}%`, width: `${pct(max) - pct(min)}%`, background: known >= 6 ? "var(--ink)" : known >= 3 ? "var(--ink-soft)" : "var(--sand)" }}
      />
    </div>
  )
}

function Questions({ initial, onDone }: { initial: Answers; onDone: (a: Answers) => void }) {
  const tr = useT()
  const lang = useLang()
  const [i, setI] = React.useState(0)
  const [a, setA] = React.useState<Answers>(initial)
  const step = STEPS[i]
  const v = marketValue(a)
  const precision = Math.round((v.known / STEPS.length) * 100)
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const set = (patch: Answers) => setA((x) => ({ ...x, ...patch }))
  const free = step === "years" || step === "certs" || step === "vision" || step === "gpa"
  const answered = a[step] !== undefined
  const next = () => {
    if (step === "years" && a.years === undefined) set({ years: 0 })
    if (step === "vision" && a.vision === undefined) set({ vision: [] })
    if (step === "gpa" && a.gpa === undefined) set({ gpa: (a.gpaScale ?? 5) === 5 ? 4 : 3.2, gpaScale: a.gpaScale ?? 5 })
    setI(i + 1)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
      <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6" aria-live="polite">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm text-muted-foreground">{tr({ ar: "النطاق المتوقع حتى الآن", en: "Expected range so far" })}</span>
          <span className="text-sm text-muted-foreground tabular">{tr({ ar: `دقة التقدير ${num(lang, precision)}%`, en: `${precision}% precise` })}</span>
        </div>
        {/* Lowest first in the reading order; each figure keeps its digits left to right. */}
        <div className="flex items-baseline gap-2 text-2xl font-semibold tabular md:text-3xl">
          {lang === "en" && <span className="text-base text-muted-foreground">SAR</span>}
          <span dir="ltr"><SlidingNumber number={v.min} thousandSeparator="," /></span>
          <span className="text-muted-foreground">–</span>
          <span dir="ltr"><SlidingNumber number={v.max} thousandSeparator="," /></span>
          {lang === "ar" && <span className="text-base text-muted-foreground">ر.س</span>}
        </div>
        <RangeBar min={v.min} max={v.max} known={v.known} />
        <span className="text-xs text-muted-foreground">{tr(v.known >= 7 ? { ar: "النطاق في أضيق حالاته تقريباً.", en: "The range is about as narrow as it gets." } : { ar: "كل إجابة تضيّق النطاق.", en: "Every answer narrows the range." })}</span>
      </div>

      <div className="flex items-center gap-3">
        <Progress value={((i + 1) / STEPS.length) * 100} className="h-1.5 flex-1" aria-hidden />
        <span className="text-sm tabular text-muted-foreground">{lang === "ar" ? `${i + 1} من ${STEPS.length}` : `${i + 1} of ${STEPS.length}`}</span>
      </div>

      <AutoHeight deps={[i]}>
        <fieldset className="flex flex-col gap-5 p-0.5" key={step}>
          <legend className="mb-5 text-[1.6rem] font-semibold leading-snug">{tr(TITLES[step])}</legend>
          {step === "field" && (
            <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
              {MV_FIELDS.map((f) => <Choice key={f.id} on={a.field === f.id} onClick={() => set({ field: f.id })}>{tr(f.label)}</Choice>)}
            </div>
          )}
          {step === "degree" && (
            <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
              {DEGREES.map((d) => <Choice key={d.id} on={a.degree === d.id} onClick={() => set({ degree: d.id })}>{tr(d.label)}</Choice>)}
            </div>
          )}
          {step === "tier" && (
            <div role="radiogroup" className="grid gap-2">
              {TIERS.map((d) => <Choice key={d.id} on={a.tier === d.id} onClick={() => set({ tier: d.id })} hint={tr(d.hint)}>{tr(d.label)}</Choice>)}
            </div>
          )}
          {step === "city" && (
            <div role="radiogroup" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CITY_IDS.map((c) => <Choice key={c} on={a.city === c} onClick={() => set({ city: c })}>{tr(CITIES[c])}</Choice>)}
            </div>
          )}
          {step === "years" && (
            <div className="flex flex-col gap-5">
              <span className="text-5xl font-semibold tabular">{num(lang, a.years ?? 0)}<span className="ms-2 text-lg font-normal text-muted-foreground">{tr(yearsUnit(a.years ?? 0))}</span></span>
              <Slider min={0} max={20} step={1} value={[a.years ?? 0]} onValueChange={(val) => set({ years: Array.isArray(val) ? val[0] : (val as number) })} aria-label={tr(TITLES.years)} />
            </div>
          )}
          {step === "certs" && <Stepper value={a.certs ?? 0} onChange={(n) => set({ certs: n })} max={8} />}
          {step === "gpa" && <GpaInput a={a} set={set} />}
          {step === "vision" && <VisionInput a={a} set={set} />}
          {WHY[step] && <p className="text-sm leading-relaxed text-muted-foreground">{tr(WHY[step]!)}</p>}
        </fieldset>
      </AutoHeight>

      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" className="h-11 rounded-full px-4" disabled={i === 0} onClick={() => setI(i - 1)}>
          <Back className="size-4" /> {tr({ ar: "السابق", en: "Back" })}
        </Button>
        <div className="flex gap-2">
          {!answered && !free && i < STEPS.length - 1 && (
            <Button variant="ghost" className="h-11 rounded-full px-4" onClick={() => setI(i + 1)}>{tr({ ar: "تخطّ", en: "Skip" })}</Button>
          )}
          {i < STEPS.length - 1 ? (
            <Button className="h-11 rounded-full px-7" disabled={!answered && !free} onClick={next}>
              {tr({ ar: "التالي", en: "Next" })}
            </Button>
          ) : (
            <Button className="h-11 rounded-full px-7" onClick={() => onDone({ ...a, certs: a.certs ?? 0, years: a.years ?? 0, vision: a.vision ?? [], gpaScale: a.gpaScale ?? 5, gpa: a.gpa === undefined ? null : a.gpa })}>{tr({ ar: "اعرض النتيجة", en: "Show my result" })}</Button>
          )}
        </div>
      </div>
    </div>
  )
}

/** Points out of 100 for the five scored factors, and the Vision 2030 match as a %. */
function factorPoints(a: Answers) {
  const g = gpaShare(a)
  return {
    degree: a.degree ? { diploma: 12, bachelor: 18, master: 22, phd: 25 }[a.degree] : 0,
    years: Math.min(25, Math.round((a.years ?? 0) * 2.5)),
    rank: a.tier ? { a: 20, b: 14, c: 9 }[a.tier] : 0,
    certs: Math.min(15, (a.certs ?? 0) * 5),
    gpa: g === undefined ? null : Math.round(g * 10),
    vision: visionMatch(a),
  }
}

const FIELD_CERT: Record<string, string> = { software: "aws-sa", data: "aws-sa", security: "cissp", engineering: "pmp", finance: "cfa", hr: "pmp", marketing: "pmp", health: "pmp" }

function Report({ report, onEdit, onRestart }: { report: Report; onEdit: (a: Answers) => void; onRestart: () => void }) {
  const tr = useT()
  const lang = useLang()
  const a = report.answers
  const v = marketValue(a)
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState<Answers>(a)
  const prev = report.history[1]
  const tier = tierIndexOf(v.mid)
  const field = MV_FIELDS.find((f) => f.id === a.field)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const pts = factorPoints(a)
  const scored = pts.degree + pts.years + pts.rank + pts.certs + (pts.gpa ?? 0)

  // The market for this field, at this experience, as percentile bands.
  const table = useBands()
  const band = bandFor(a.field, table)
  const scale = 1 + Math.min(a.years ?? 0, 15) * BAND_YEAR
  const pcts = [band.p10, band.p25, band.p50, band.p75, band.p90].map((x) => Math.round((x * scale) / 100) * 100)
  const at = pcts.filter((p) => p <= v.mid).length - 1 // index of the band's lower percentile, -1 below p10
  const target = Math.min(4, at + 1)
  const P_LABELS = ["10", "25", "50", "75", "90"]
  const P_AT = [10, 25, 50, 75, 90]
  // Roughly where the value falls between the two percentiles around it.
  const standing = at < 0 ? 0 : at >= 4 ? 90 : Math.round(P_AT[at] + ((v.mid - pcts[at]) / Math.max(1, pcts[at + 1] - pcts[at])) * (P_AT[at + 1] - P_AT[at]))
  const spread = Math.round(((v.max - v.min) / 2 / v.mid) * 100)

  // What if: certificates, degree, years.
  const [simCerts, setSimCerts] = React.useState<string[]>([])
  const [simDegree, setSimDegree] = React.useState<MvAnswers["degree"]>(a.degree ?? "bachelor")
  const [simYears, setSimYears] = React.useState(a.years ?? 0)
  const simBase = marketValue({ ...a, degree: simDegree, years: simYears }).mid
  const simMid = Math.round((simBase * simCerts.reduce((m, id) => m * (1 + (WHAT_IF_CERTS.find((c) => c.id === id)?.effect ?? 0)), 1)) / 100) * 100
  const simDiff = simMid - v.mid
  const simPct = Math.round((simDiff / v.mid) * 100)
  const simTier = tierIndexOf(simMid)
  const simChanged = simCerts.length > 0 || simDegree !== (a.degree ?? "bachelor") || simYears !== (a.years ?? 0)

  // Steps to raise it: the three biggest, with their SAR effect.
  const cert = WHAT_IF_CERTS.find((c) => c.id === FIELD_CERT[a.field ?? ""]) ?? WHAT_IF_CERTS[2]
  const fit = VISION_FIT[a.field ?? ""] ?? ["data", "ai", "cloud"]
  const candidates: { title: Txt; gain: number; href: string }[] = [
    { title: { ar: `شهادة ${cert.label}`, en: `The ${cert.label} certificate` }, gain: Math.round((v.mid * cert.effect) / 100) * 100, href: "/me/profile" },
    { title: { ar: "ماجستير في تخصصك", en: "A master's in your field" }, gain: a.degree === "bachelor" || a.degree === "diploma" ? marketValue({ ...a, degree: "master" }).mid - v.mid : 0, href: "/me/profile" },
    { title: { ar: "طبّق مهارات رؤية 2030 المطلوبة في مجالك", en: "Apply the Vision 2030 skills your field asks for" }, gain: marketValue({ ...a, vision: fit }).mid - v.mid, href: "/me/campaigns" },
    { title: { ar: "سنتان إضافيتان من الخبرة", en: "Two more years of experience" }, gain: marketValue({ ...a, years: (a.years ?? 0) + 2 }).mid - v.mid, href: "/me/jobs" },
  ]
  const steps = candidates.filter((x) => x.gain > 0).sort((x, y) => y.gain - x.gain).slice(0, 3)
  const upTo = Math.min(35, Math.round((steps.reduce((n, s) => n + s.gain, 0) / v.mid) * 100))

  // Jobs that match or exceed the value.
  const jobs = [...JOBS]
    .filter((j) => j.status === "active" && j.salary[1] >= v.mid * 0.95)
    .map((j) => ({ j, diff: Math.round((((j.salary[0] + j.salary[1]) / 2 - v.mid) / v.mid) * 100) }))
    .filter((x) => x.diff >= -6)
    .sort((x, y) => matchFor(y.j, a.field) - matchFor(x.j, a.field))
    .slice(0, 4)

  return (
    <div className="flex flex-col gap-10">
      {/* Calm reveal: the value and the tier; beside it, what it means and how sure it is */}
      <section className="reveal-in grid gap-8 rounded-[2rem] border bg-card p-6 md:p-9 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted-foreground">{tr({ ar: "قيمتك السوقية الشهرية", en: "Your monthly market value" })}{field ? ` · ${tr(field.label)}` : ""}</span>
            <span className="text-5xl font-semibold tabular md:text-6xl">{sar(lang, v.mid)}</span>
            <span className="text-lg text-muted-foreground">
              {tr({ ar: "النطاق العادل ", en: "Fair range " })}<span className="font-medium text-foreground tabular">{sarRange(lang, v.min, v.max)}</span>
            </span>
            {prev && (
              <span className="text-sm text-muted-foreground">
                {v.mid === prev.mid ? tr({ ar: "مثل تقريرك السابق", en: "The same as your last report" }) : <>
                  {v.mid > prev.mid ? tr({ ar: "أعلى من تقريرك السابق بـ ", en: "Up from your last report by " }) : tr({ ar: "أقل من تقريرك السابق بـ ", en: "Down from your last report by " })}
                  <span className="font-medium text-foreground tabular">{sar(lang, Math.abs(v.mid - prev.mid))}</span>
                </>}
              </span>
            )}
          </div>
          <TierBar tier={tier} />
          <div className="mt-auto flex flex-wrap gap-2">
            <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => { setDraft(a); setEditing(true) }}><Pencil className="size-4" /> {tr({ ar: "عدّل الإجابات", en: "Edit answers" })}</Button>
            <Button variant="outline" className="h-11 rounded-full px-5" onClick={async () => { await navigator.clipboard?.writeText(location.origin + location.pathname).catch(() => {}); toast(tr({ ar: "نُسخ رابط التقرير", en: "Report link copied" })) }}><Share2 className="size-4" /> {tr({ ar: "مشاركة التقرير", en: "Share report" })}</Button>
            <Button variant="ghost" className="h-11 rounded-full px-4" onClick={onRestart}><RotateCcw className="size-4" /> {tr({ ar: "ابدأ من جديد", en: "Start again" })}</Button>
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:border-s lg:ps-10">
          <h2 className="text-sm font-medium text-muted-foreground">{tr({ ar: "ما يعنيه هذا", en: "What this means" })}</h2>
          <TierMeaning tier={tier} />
          <dl className="flex flex-col gap-4 text-[0.95rem] leading-relaxed">
            <div className="flex flex-col gap-0.5">
              <dt className="text-sm text-muted-foreground">{tr({ ar: "مكانك بين أقرانك", en: "Where you stand among peers" })}</dt>
              <dd>
                {at < 0
                  ? tr({ ar: `دون أغلب من لديهم خبرة مثل خبرتك في ${field ? field.label.ar : "تخصصك"}؛ بلوغ المئين العاشر أول هدف.`, en: `Below most people with experience like yours in ${field ? field.label.en.toLowerCase() : "your field"}; reaching the 10th percentile is the first goal.` })
                  : tr({ ar: `تكسب أكثر من نحو ${num(lang, standing)}% ممن لديهم خبرة مثل خبرتك في ${field ? field.label.ar : "تخصصك"}.`, en: `You earn more than about ${standing}% of people with experience like yours in ${field ? field.label.en.toLowerCase() : "your field"}.` })}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-sm text-muted-foreground">{tr({ ar: "مدى الدقة", en: "How sure this is" })}</dt>
              <dd>
                {tr({ ar: `مبنية على ${num(lang, v.known)} من ${num(lang, STEPS.length)} إجابات، فالنطاق العادل ±${num(lang, spread)}% حول قيمتك.`, en: `Based on ${v.known} of ${STEPS.length} answers, so the fair range is ±${spread}% around your value.` })}
              </dd>
            </div>
          </dl>
          <p className="mt-auto text-xs text-muted-foreground">{tr(MARKET_SOURCE)}</p>
        </div>
      </section>

      {/* How the value is worked out: the six factors */}
      <Section title={tr({ ar: "كيف تُحسب قيمتك", en: "How your value is worked out" })} action={<span className="text-sm text-muted-foreground tabular">{tr({ ar: `${scored} من 100 نقطة`, en: `${scored} of 100 points` })}</span>}>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {FULL_FACTORS.map((f) => {
            const value = pts[f.id as keyof typeof pts]
            return (
              <li key={f.id} className="flex flex-col gap-2 rounded-3xl border bg-card p-5">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{tr(f.label)}</span>
                  <span className="shrink-0 font-semibold tabular">
                    {f.max === null ? `${value}%` : value === null ? "—" : `${value}/${f.max}`}
                  </span>
                </span>
                {f.max !== null && value !== null && <Progress value={((value as number) / f.max) * 100} className="h-1.5" aria-hidden />}
                {f.max === null && <Progress value={value as number} className="h-1.5" aria-hidden />}
                <span className="text-sm leading-relaxed text-muted-foreground">
                  {f.id === "gpa" && value === null ? tr({ ar: "اخترت عدم الإفصاح، فلا يدخل في الحساب.", en: "You chose not to say, so it isn't counted." }) : f.id === "vision" ? tr({ ar: "مطابقة مهاراتك لاحتياج مشاريع الرؤية في مجالك.", en: "How your skills match what Vision projects in your field need." }) : tr(f.line)}
                </span>
              </li>
            )
          })}
        </ul>
      </Section>

      {/* The market for the field, as percentile bands */}
      <Section title={tr({ ar: `سوق ${field ? field.label.ar : "تخصصك"} بالأرقام`, en: `The ${field ? field.label.en.toLowerCase() : "your field's"} market in figures` })}>
        <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6">
          <ol className="grid grid-cols-5 gap-1.5 md:gap-2">
            {pcts.map((p, i) => (
              <li key={i} className={cn("flex flex-col gap-1.5 rounded-2xl p-2.5 text-center md:p-3.5", i === at ? "bg-foreground text-background" : i === target && target !== at ? "border border-foreground" : "bg-muted")}>
                <span className="text-[0.7rem] opacity-80 md:text-xs">{tr({ ar: `المئين ${P_LABELS[i]}`, en: `P${P_LABELS[i]}` })}</span>
                <span className="text-sm font-semibold tabular md:text-lg">{num(lang, p)}</span>
                {i === at && <span className="text-[0.65rem] md:text-xs">{tr({ ar: "نطاقك الحالي", en: "Your current band" })}</span>}
                {i === target && target !== at && <span className="text-[0.65rem] md:text-xs">{tr({ ar: "هدفك التالي", en: "Your next target" })}</span>}
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted-foreground">
            {at < 0
              ? tr({ ar: "قيمتك دون المئين العاشر لهذا التخصص؛ هدفك الأول بلوغه.", en: "Your value is below the 10th percentile for this field; your first target is to reach it." })
              : tr({ ar: `ريال شهرياً لمن لديهم خبرة مثل خبرتك. قيمتك بين المئين ${P_LABELS[at]}${at < 4 ? ` والمئين ${P_LABELS[at + 1]}` : ""}.`, en: `SAR a month for people with experience like yours. Your value sits ${at < 4 ? `between P${P_LABELS[at]} and P${P_LABELS[at + 1]}` : "at or above P90"}.` })}
          </p>
        </div>
      </Section>

      {/* What if */}
      <Section title={tr({ ar: "جرّب قبل أن تستثمر: ماذا لو؟", en: "Try before you invest: what if?" })}>
        <div className="grid gap-5 rounded-3xl border bg-card p-5 md:p-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">{tr({ ar: "أضف شهادة", en: "Add a certificate" })}</span>
              <div className="flex flex-wrap gap-2">
                {WHAT_IF_CERTS.map((c) => {
                  const on = simCerts.includes(c.id)
                  return (
                    <Chip key={c.id} on={on} onClick={() => setSimCerts(on ? simCerts.filter((x) => x !== c.id) : [...simCerts, c.id])}>
                      <span dir="ltr">{c.label}</span>
                      <span className={cn("text-xs tabular", on ? "opacity-80" : "text-success")} dir="ltr">+{num(lang, Math.round((v.mid * c.effect) / 100) * 100)}</span>
                    </Chip>
                  )
                })}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">{tr({ ar: "المؤهل", en: "Degree" })}</span>
              <div className="flex flex-wrap gap-2">{DEGREES.map((d) => <Chip key={d.id} on={simDegree === d.id} onClick={() => setSimDegree(d.id)}>{tr(d.label)}</Chip>)}</div>
            </div>
            <label className="flex flex-col gap-3 text-sm font-medium">
              <span className="flex items-baseline justify-between"><span>{tr({ ar: "سنوات الخبرة", en: "Years of experience" })}</span><span className="text-muted-foreground"><span className="text-base font-semibold text-foreground tabular">{num(lang, simYears)}</span> {tr(yearsUnit(simYears))}</span></span>
              <Slider min={0} max={20} value={[simYears]} onValueChange={(val) => setSimYears(Array.isArray(val) ? val[0] : (val as number))} />
            </label>
          </div>
          <div className="flex flex-col gap-4 self-start rounded-2xl bg-muted p-5 lg:sticky lg:top-24" aria-live="polite">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">{tr({ ar: "الآن", en: "Now" })}</span>
                <span className="text-lg font-medium text-ink-soft tabular">{sar(lang, v.mid)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">{tr({ ar: "بعد التغييرات", en: "With the changes" })}</span>
                <span className="text-2xl font-semibold tabular">{sar(lang, simMid)}</span>
              </div>
            </div>
            {simDiff === 0 ? (
              <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "أضف شهادة أو غيّر المؤهل أو السنوات لترى أثرها قبل أن تستثمر وقتك ومالك.", en: "Add a certificate or change the degree or years to see the effect before you invest your time and money." })}</p>
            ) : (
              <p className="text-sm leading-relaxed">
                <span className={cn("font-medium tabular", simDiff > 0 ? "text-success" : "text-destructive")}>
                  <span dir="ltr">{simDiff > 0 ? "+" : "−"}{num(lang, Math.abs(simDiff))}</span> {tr({ ar: "ر.س شهرياً", en: "SAR a month" })} (<span dir="ltr">{simDiff > 0 ? "+" : "−"}{Math.abs(simPct)}%</span>)
                </span>
                {simTier !== tier && <span className="text-ink-soft">{tr({ ar: ` · تنقلك إلى شريحة «${VALUE_TIERS[simTier].label.ar}»`, en: ` · moves you to the ${VALUE_TIERS[simTier].label.en.toLowerCase()} tier` })}</span>}
              </p>
            )}
            {simChanged && (
              <Button variant="ghost" className="h-10 w-fit rounded-full px-3 text-sm" onClick={() => { setSimCerts([]); setSimDegree(a.degree ?? "bachelor"); setSimYears(a.years ?? 0) }}>
                <RotateCcw className="size-4" /> {tr({ ar: "أعد إلى إجاباتك", en: "Back to your answers" })}
              </Button>
            )}
          </div>
        </div>
      </Section>

      {/* Steps to raise it */}
      {steps.length > 0 && (
        <Section title={<>{tr({ ar: "خطوات ترفع قيمتك حتى ", en: "Steps that raise your value by up to " })}<span dir="ltr" className="tabular">+{upTo}%</span></>}>
          <ol className="grid gap-3 md:grid-cols-3">
            {steps.map((st, i) => (
              <li key={i}>
                <Link href={st.href} className="flex h-full flex-col gap-3 rounded-3xl border bg-card p-5 transition-colors hover:border-stone">
                  <span className="text-sm tabular text-muted-foreground">0{i + 1}</span>
                  <span className="flex-1 font-medium">{tr(st.title)}</span>
                  <span className="text-sm text-success tabular">{lang === "ar" ? `+${num(lang, st.gain)} ر.س شهرياً` : `+SAR ${num(lang, st.gain)} a month`}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section title={tr({ ar: "وظائف تطابق أو تتجاوز قيمتك", en: "Jobs that match or exceed your value" })} action={<Link href="/me/jobs" className="flex min-h-10 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">{tr({ ar: "كل الوظائف", en: "All jobs" })} <Go className="size-4" /></Link>}>
        <div className="grid gap-3 2xl:grid-cols-2">
          {jobs.map(({ j, diff }) => (
            <JobRow
              key={j.id}
              job={j}
              lang={lang}
              href={`/me/jobs/${j.id}`}
              tag={<StateBadge tone={diff <= 5 ? "success" : "outline"}>{diff <= 5 ? tr({ ar: "مطابقة تامة", en: "Exact match" }) : tr({ ar: `أعلى من قيمتك بـ ${diff}%`, en: `${diff}% above your value` })}</StateBadge>}
            />
          ))}
        </div>
      </Section>

      {report.history.length > 1 && (
        <Section title={<span className="flex items-center gap-2"><History className="size-5" /> {tr({ ar: "تقاريرك السابقة", en: "Your earlier reports" })}</span>}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card px-5">
            {report.history.map((h, i) => (
              <li key={h.at} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="text-muted-foreground">{new Date(h.at).toLocaleDateString(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}{i === 0 && ` · ${tr({ ar: "الحالي", en: "current" })}`}</span>
                <span className="font-medium tabular">{sar(lang, h.mid)}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Edit everything together */}
      <Sheet open={editing} onOpenChange={setEditing}>
        <SheetContent side={lang === "ar" ? "left" : "right"} className="w-full overflow-y-auto overscroll-contain sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{tr({ ar: "عدّل إجاباتك", en: "Edit your answers" })}</SheetTitle>
            <SheetDescription>{tr({ ar: "كل الأسئلة في مكان واحد. تتحدث القيمة عند الحفظ.", en: "Every question in one place. The value updates when you save." })}</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-6 px-4">
            <label className="flex flex-col gap-2 text-sm font-medium">{tr({ ar: "المجال", en: "Field" })}
              <SelectField value={draft.field} onValueChange={(x) => setDraft({ ...draft, field: x })} options={MV_FIELDS.map((f) => ({ value: f.id, label: tr(f.label) }))} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">{tr({ ar: "المؤهل", en: "Qualification" })}
              <SelectField value={draft.degree} onValueChange={(x) => setDraft({ ...draft, degree: x as MvAnswers["degree"] })} options={DEGREES.map((d) => ({ value: d.id, label: tr(d.label) }))} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">{tr({ ar: "تصنيف الجامعة", en: "University ranking" })}
              <SelectField value={draft.tier} onValueChange={(x) => setDraft({ ...draft, tier: x as MvAnswers["tier"] })} options={TIERS.map((d) => ({ value: d.id, label: tr(d.label) }))} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">{tr({ ar: "المدينة", en: "City" })}
              <SelectField value={draft.city} onValueChange={(x) => setDraft({ ...draft, city: x })} options={CITY_IDS.map((c) => ({ value: c, label: tr(CITIES[c]) }))} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium"><span className="flex justify-between">{tr({ ar: "سنوات الخبرة", en: "Experience" })}<span className="tabular">{draft.years}</span></span>
              <Slider min={0} max={20} value={[draft.years ?? 0]} onValueChange={(val) => setDraft({ ...draft, years: Array.isArray(val) ? val[0] : (val as number) })} />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium"><span className="flex justify-between">{tr({ ar: "الشهادات المهنية", en: "Certificates" })}<span className="tabular">{draft.certs}</span></span>
              <Slider min={0} max={8} value={[draft.certs ?? 0]} onValueChange={(val) => setDraft({ ...draft, certs: Array.isArray(val) ? val[0] : (val as number) })} />
            </label>
            <div className="flex flex-col gap-3 text-sm font-medium">{tr({ ar: "المعدل التراكمي", en: "GPA" })}<GpaInput a={draft} set={(p) => setDraft({ ...draft, ...p })} /></div>
            <div className="flex flex-col gap-3 text-sm font-medium">{tr({ ar: "مهارات رؤية 2030", en: "Vision 2030 skills" })}<VisionInput a={draft} set={(p) => setDraft({ ...draft, ...p })} /></div>
            <div className="rounded-2xl bg-muted p-4 text-sm">{tr({ ar: "القيمة الجديدة", en: "New value" })}: <span className="font-semibold tabular">{sar(lang, marketValue(draft).mid)}</span></div>
          </div>
          <SheetFooter className="pb-safe">
            <Button className="h-12 rounded-full" onClick={() => { onEdit(draft); setEditing(false) }}><Check className="size-4" /> {tr({ ar: "احفظ وأعد الحساب", en: "Save and recalculate" })}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}

/** The one saved result every other screen reads (dashboards, job pages, the university's totals). */
export function useSavedValue() {
  const account = useAccount()
  const report = (account?.answers?.mv as Report | undefined) ?? null
  return { account, report, value: report ? marketValue(report.answers) : null }
}

export function MarketValueFlow() {
  const account = useAccount()
  const tr = useT()
  const [phase, setPhase] = React.useState<"questions" | "thinking" | "report" | null>(null)
  const [calc] = React.useState(fromCalc)
  const report = (account?.answers?.mv as Report | undefined) ?? null

  React.useEffect(() => {
    if (account && phase === null) setPhase(report && !calc ? "report" : "questions")
  }, [account, phase, report, calc])

  const save = (answers: Answers) => {
    const v = marketValue(answers)
    updateAccount((acc) => {
      const old = (acc.answers.mv as Report | undefined)?.history ?? []
      return { answers: { ...acc.answers, mv: { answers, history: [{ at: Date.now(), mid: v.mid, min: v.min, max: v.max }, ...old].slice(0, 6) } }, checklist: [...new Set([...acc.checklist, "value"])] }
    })
  }

  if (!account || phase === null) return <div className="flex justify-center py-24"><Spinner /></div>

  if (phase === "thinking")
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-28 text-center" role="status">
        <Spinner className="size-6" />
        <p className="text-lg">{tr({ ar: "نقارن إجاباتك بآلاف الرواتب في السوق السعودي", en: "Comparing your answers with thousands of Saudi salaries" })}</p>
      </div>
    )

  if (phase === "questions" || !report) {
    const base: Answers = report && !calc ? {} : { ...(report?.answers ?? {}) }
    return (
      <div className="flex flex-col gap-6">
        {calc && (
          <p className="mx-auto w-full max-w-2xl rounded-2xl bg-muted px-4 py-3 text-sm">
            {tr({ ar: "أكملنا إجاباتك الأربع من الحاسبة. أضف المجال والمدينة والمعدل ومهارات الرؤية ليدقّ الحساب.", en: "We carried over your four answers from the calculator. Add your field, city, GPA and Vision skills to sharpen it." })}
          </p>
        )}
        <Questions
          initial={{ ...base, field: (account.answers.field as string) ?? base.field, city: (account.answers.city as string) ?? base.city, ...(calc ?? {}) }}
          onDone={(answers) => {
            save(answers)
            if (calc) window.history.replaceState(null, "", window.location.pathname)
            setPhase("thinking")
            setTimeout(() => setPhase("report"), 1600)
          }}
        />
      </div>
    )
  }

  return <Report report={report} onEdit={(a) => { save(a); toast(tr({ ar: "حُدّثت قيمتك السوقية", en: "Your market value was updated" })) }} onRestart={() => setPhase("questions")} />
}

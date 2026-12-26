"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { useLang, useT } from "@/components/providers/lang"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { useAccount } from "@/lib/account"
import { goToSite } from "@/lib/handoff"
import { siteFromHost, siteUrl } from "@/lib/sites"
import { BAND_CERT, BAND_YEAR, QUICK_CERTS, QUICK_DEFAULT, QUICK_DEGREES, QUICK_RANKS, quickValue, VALUE_TIERS, type QuickAnswers } from "@/lib/data/education"
import { num, sar, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useBands } from "@/lib/bands"

export const QUICK_NOTE: Txt = { ar: "تقدير مبدئي من أربعة عوامل؛ يدقّ أكثر في الحساب الكامل.", en: "A first estimate from four factors; the full calculation is more precise." }

/** The answers travel to /me/market-value in the URL (no personal data: four choices). */
export function quickQuery(a: QuickAnswers) {
  return `from=calc&d=${a.degree}&y=${a.years}&c=${a.certs}&r=${a.rank}`
}

/** "years" with the right Arabic plural for the number shown beside it. */
export function yearsUnit(n: number): Txt {
  const ar = n === 2 ? "سنتان" : n >= 3 && n <= 10 ? "سنوات" : "سنة"
  return { ar, en: n === 1 ? "year" : "years" }
}

/** What each tier means, in a line. */
const TIER_LINES: Txt[] = [
  { ar: "بداية المسار: قريب من رواتب السنة الأولى في أغلب التخصصات.", en: "The start of the path: close to first-year pay in most fields." },
  { ar: "أساس ثابت: فوق رواتب البداية، ودون متوسط السوق بقليل.", en: "A steady base: above starting pay, a little under the market average." },
  { ar: "في قلب السوق: نحو نصف من يشبهونك يكسبون أقل، ونصفهم أكثر.", en: "The heart of the market: about half of people like you earn less, half more." },
  { ar: "فوق متوسط السوق: خبرتك وشهاداتك تميّزك عن أغلب المتقدمين.", en: "Above the market average: your experience and certificates set you apart from most applicants." },
  { ar: "الشريحة العليا: قلة في السوق تبلغ هذا المستوى.", en: "The top tier: few in the market reach this level." },
]

/** The tier in words: its band in riyals and what it means. */
export function TierMeaning({ tier, className }: { tier: number; className?: string }) {
  const tr = useT()
  const lang = useLang()
  const t = VALUE_TIERS[tier]
  const from = tier === 0 ? null : VALUE_TIERS[tier - 1].max
  const band: Txt =
    from === null ? { ar: `حتى ${num(lang, t.max)} ر.س`, en: `up to SAR ${num(lang, t.max)}` }
    : tier === VALUE_TIERS.length - 1 ? { ar: `أكثر من ${num(lang, from)} ر.س`, en: `over SAR ${num(lang, from)}` }
    : { ar: `${num(lang, from)} – ${num(lang, t.max)} ر.س`, en: `SAR ${num(lang, from)} – ${num(lang, t.max)}` }
  return (
    <div className={cn("flex flex-col gap-1 rounded-2xl bg-muted/70 px-4 py-3.5", className)}>
      <span className="text-sm">
        <span className="font-medium">{tr({ ar: `شريحة «${t.label.ar}»`, en: `The ${t.label.en.toLowerCase()} tier` })}</span>
        <span className="text-muted-foreground tabular"> · {tr(band)}</span>
      </span>
      <p className="text-sm leading-relaxed text-ink-soft">{tr(TIER_LINES[tier])}</p>
    </div>
  )
}

/** The five tiers as a bar, with the current one marked. */
export function TierBar({ tier, className }: { tier: number; className?: string }) {
  const tr = useT()
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="grid grid-cols-5 gap-1" aria-hidden>
        {VALUE_TIERS.map((t, i) => <span key={t.id} className={cn("h-2.5 rounded-full", i === tier ? "bg-foreground" : i < tier ? "bg-stone/60" : "bg-muted")} />)}
      </div>
      <div className="grid grid-cols-5 gap-1 text-[0.7rem] leading-tight text-muted-foreground sm:text-xs">
        {VALUE_TIERS.map((t, i) => <span key={t.id} className={cn("text-center", i === tier && "font-medium text-foreground")}>{tr(t.label)}</span>)}
      </div>
      <span className="sr-only">{tr({ ar: `الشريحة: ${VALUE_TIERS[tier].label.ar}`, en: `Tier: ${VALUE_TIERS[tier].label.en}` })}</span>
    </div>
  )
}

function nextStepLine(a: QuickAnswers): Txt | null {
  const cert = a.certs < 3 ? Math.round((BAND_CERT / (1 + a.certs * BAND_CERT)) * 100) : 0
  const year = a.years < 15 ? Math.round((BAND_YEAR / (1 + a.years * BAND_YEAR)) * 100) : 0
  if (cert && year) return { ar: `إضافة شهادة مهنية ترفع التقدير بنحو ${cert}%، وسنة خبرة إضافية بنحو ${year}%.`, en: `A professional certificate adds about ${cert}%, and another year of experience about ${year}%.` }
  if (cert) return { ar: `إضافة شهادة مهنية ترفع التقدير بنحو ${cert}%.`, en: `A professional certificate adds about ${cert}%.` }
  if (year) return { ar: `سنة خبرة إضافية ترفع التقدير بنحو ${year}%.`, en: `Another year of experience adds about ${year}%.` }
  return null
}

/** The result: monthly value, fair range, the tier bar, what the next step adds, and the note. */
export function ValueCard({ answers, className, children, headingLevel = "h2", explain = false }: { answers: QuickAnswers; className?: string; children?: React.ReactNode; headingLevel?: "h2" | "h3"; explain?: boolean }) {
  const tr = useT()
  const lang = useLang()
  const bands = useBands()
  const v = quickValue(answers, bands)
  const next = nextStepLine(answers)
  const H = headingLevel
  return (
    <section className={cn("flex flex-col gap-5 rounded-[2rem] border bg-card p-6 md:p-8", className)} aria-live="polite">
      <div className="flex flex-col gap-1.5">
        <H className="text-sm font-normal text-muted-foreground">{tr({ ar: "القيمة السوقية المقدّرة شهرياً", en: "Estimated monthly market value" })}</H>
        <span className="text-4xl font-semibold tabular md:text-5xl">{sar(lang, v.value)}</span>
        <span className="text-muted-foreground">
          {tr({ ar: "النطاق العادل: ", en: "Fair range: " })}
          <span className="font-medium text-foreground tabular">{num(lang, v.min)} – {num(lang, v.max)}</span>
        </span>
      </div>
      <TierBar tier={v.tier} />
      {explain && <TierMeaning tier={v.tier} />}
      {next && <p className="text-sm leading-relaxed text-ink-soft">{tr(next)}</p>}
      <p className="text-xs leading-relaxed text-muted-foreground">{tr(QUICK_NOTE)}</p>
      {children}
    </section>
  )
}

/** A question's number and wording. */
function Ask({ n, id, children }: { n: number; id?: string; children: React.ReactNode }) {
  const lang = useLang()
  return (
    <span className="flex items-baseline gap-2.5 font-medium">
      <span className="text-sm text-muted-foreground tabular" aria-hidden>{num(lang, n)}</span>
      <span id={id}>{children}</span>
    </span>
  )
}

function Segmented<T extends string | number>({ n, label, value, options, onChange }: { n: number; label: string; value: T; options: { id: T; label: Txt }[]; onChange: (v: T) => void }) {
  const tr = useT()
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-3">
      <Ask n={n}>{label}</Ask>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {options.map((o) => (
          <button
            key={String(o.id)}
            type="button"
            role="radio"
            aria-checked={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn("min-h-12 flex-1 rounded-2xl border px-3 text-[0.95rem] transition-colors sm:min-w-24", value === o.id ? "border-foreground bg-foreground text-background" : "bg-card hover:border-stone")}
          >
            {tr(o.label)}
          </button>
        ))}
      </div>
    </div>
  )
}

/** «احسب قيمتك الكاملة»: sign in if needed (sheet), then the full value opens with these answers. */
export function FullValueButton({ answers, className }: { answers: QuickAnswers; className?: string }) {
  const tr = useT()
  const lang = useLang()
  const gate = useSignInGate("jobs")
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const href = `/me/market-value?${quickQuery(answers)}`
  const account = useAccount()
  // The full value lives in a job seeker's workspace; other accounts would only be sent back to their own.
  if (account && account.role !== "individual" && account.role !== "student")
    return <p className={cn("text-sm leading-relaxed text-muted-foreground", className)}>{tr({ ar: "القيمة الكاملة في حسابات الأفراد والطلاب.", en: "The full value is in individual and student accounts." })}</p>
  return (
    <Button
      className={cn("h-12 rounded-full px-6 text-base", className)}
      onClick={() => gate.require(() => (siteFromHost(location.host) === "jobs" ? location.assign(href) : goToSite(siteUrl("jobs", href))), { title: { ar: "سجّل الدخول لحساب قيمتك الكاملة", en: "Sign in for your full value" }, line: { ar: "نحفظ إجاباتك الأربع، وتكمل من حيث توقفت.", en: "Your four answers are kept; you carry on where you left off." } })}
    >
      {tr({ ar: "احسب قيمتك الكاملة", en: "Calculate your full value" })} <Go className="size-4" />
    </Button>
  )
}

/**
 * The public quick estimate on jobs /market-value: four factors as segmented
 * buttons and a slider. Desktop: inputs and result side by side. Phones: the
 * result stays pinned at the top in a compact form while the inputs scroll.
 */
export function QuickCalculator() {
  const tr = useT()
  const lang = useLang()
  const [a, setA] = React.useState<QuickAnswers>(QUICK_DEFAULT)
  const bands = useBands()
  const v = quickValue(a, bands)
  const set = (patch: Partial<QuickAnswers>) => setA((x) => ({ ...x, ...patch }))

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:gap-10">
      {/* Phones: the result pinned under the top bar */}
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 -mx-4 border-b bg-background px-4 py-3 lg:hidden" aria-hidden>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">{tr({ ar: "القيمة المقدّرة شهرياً", en: "Estimated monthly value" })}</span>
            <span className="text-2xl font-semibold tabular">{sar(lang, v.value)}</span>
          </div>
          <span className="rounded-full bg-muted px-3 py-1 text-sm font-medium">{tr(VALUE_TIERS[v.tier].label)}</span>
        </div>
        <span className="text-xs text-muted-foreground tabular">{tr({ ar: "النطاق العادل: ", en: "Fair range: " })}{num(lang, v.min)} – {num(lang, v.max)}</span>
      </div>

      <form className="flex flex-col gap-8 rounded-[2rem] border bg-card p-5 md:p-7" onSubmit={(e) => e.preventDefault()}>
        <Segmented n={1} label={tr({ ar: "ما أعلى درجة علمية لديك؟", en: "What's your highest degree?" })} value={a.degree} options={QUICK_DEGREES} onChange={(degree) => set({ degree })} />
        <div className="flex flex-col gap-3">
          <span className="flex items-baseline justify-between gap-3">
            <Ask n={2} id="qv-years">{tr({ ar: "كم سنة خبرة لديك؟", en: "How many years of experience?" })}</Ask>
            <span className="flex items-baseline gap-1.5"><span className="text-2xl font-semibold tabular">{num(lang, a.years)}</span><span className="text-sm text-muted-foreground">{tr(yearsUnit(a.years))}</span></span>
          </span>
          <Slider min={0} max={15} step={1} value={[a.years]} onValueChange={(val) => set({ years: Array.isArray(val) ? val[0] : (val as number) })} aria-labelledby="qv-years" />
          <span className="flex justify-between text-xs text-muted-foreground tabular" aria-hidden><span>{num(lang, 0)}</span><span>{tr({ ar: "15 فأكثر", en: "15+" })}</span></span>
        </div>
        <Segmented n={3} label={tr({ ar: "كم شهادة مهنية معتمدة لديك؟", en: "How many professional certificates?" })} value={a.certs} options={QUICK_CERTS} onChange={(certs) => set({ certs })} />
        <Segmented n={4} label={tr({ ar: "ما تصنيف جامعتك؟", en: "How is your university ranked?" })} value={a.rank} options={QUICK_RANKS} onChange={(rank) => set({ rank })} />
      </form>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24">
        <ValueCard answers={a} explain>
          <div className="flex flex-col gap-3 border-t pt-5">
            <p className="text-sm leading-relaxed text-ink-soft">{tr({ ar: "الحساب الكامل يضيف مجالك ومدينتك ومعدلك ومهارات رؤية 2030، ويعطيك خطوات ترفع قيمتك ووظائف تطابقها.", en: "The full calculation adds your field, city, GPA and Vision 2030 skills, with steps that raise your value and jobs that match it." })}</p>
            <FullValueButton answers={a} className="w-full sm:w-fit" />
          </div>
        </ValueCard>
      </div>
    </div>
  )
}

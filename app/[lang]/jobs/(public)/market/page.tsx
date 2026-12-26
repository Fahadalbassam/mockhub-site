import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MarketTabs } from "@/components/jobs-public/market-tabs"
import { DEMANDED_SKILLS, ROLE_SALARIES, SALARY_BY_CITY } from "@/lib/data"
import { langOf } from "@/lib/page"
import { num, sar, tx, type Txt } from "@/lib/i18n"

export const metadata: Metadata = { title: "مؤشرات السوق" }

const r100 = (n: number) => Math.round(n / 100) * 100
const avg = (k: "y2024" | "y2026") => ROLE_SALARIES.reduce((n, r) => n + r[k], 0) / ROLE_SALARIES.length
const growth = (r: (typeof ROLE_SALARIES)[number]) => Math.round(((r.y2026 - r.y2024) / r.y2024) * 100)

/** Four headline figures, each with the plain line that says what it means. */
function headline(lang: "ar" | "en"): { label: Txt; value: string; line: Txt }[] {
  const fastest = ROLE_SALARIES.reduce((a, b) => (growth(b) > growth(a) ? b : a))
  const city = SALARY_BY_CITY.reduce((a, b) => (b.salary > a.salary ? b : a))
  const skill = DEMANDED_SKILLS[0]
  const up = Math.round(((avg("y2026") - avg("y2024")) / avg("y2024")) * 100)
  return [
    { label: { ar: "متوسط الراتب الشهري", en: "Average monthly salary" }, value: sar(lang, r100(avg("y2026"))), line: { ar: `للأدوار الستة في 2026، أعلى بـ ${up}% من 2024.`, en: `Across the six roles in 2026, up ${up}% on 2024.` } },
    { label: { ar: "الأسرع نمواً", en: "Growing fastest" }, value: tx(lang, fastest.role), line: { ar: `زاد متوسط رواتبه ${growth(fastest)}% منذ 2024.`, en: `Average pay up ${growth(fastest)}% since 2024.` } },
    { label: { ar: "المهارة الأكثر طلباً", en: "Most requested skill" }, value: skill.skill, line: { ar: `تطلبها ${num(lang, skill.share)}% من إعلانات الوظائف.`, en: `Asked for in ${num(lang, skill.share)}% of job posts.` } },
    { label: { ar: "أعلى المدن أجراً", en: "Highest-paying city" }, value: tx(lang, city.city), line: { ar: `بمتوسط ${num(lang, city.salary)} ر.س شهرياً، بفضل قطاع الطاقة.`, en: `An average of SAR ${num(lang, city.salary)} a month, driven by energy.` } },
  ]
}

export default async function MarketPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
      <header className="mb-8 flex max-w-3xl flex-col gap-2">
        <h1 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "مؤشرات السوق", en: "Market indicators" })}</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "ما يدفعه السوق السعودي اليوم، وأين ينمو الطلب: الرواتب والمهارات والقطاعات، رسم واحد في كل تبويب.", en: "What the Saudi market pays today and where demand is growing: salaries, skills and sectors, one chart per tab." })}</p>
      </header>
      <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y py-6 lg:grid-cols-4">
        {headline(lang).map((f) => (
          <div key={f.label.en} className="flex flex-col gap-1.5">
            <dt className="text-sm text-muted-foreground">{tx(lang, f.label)}</dt>
            <dd className="flex flex-col gap-1">
              <span className="text-2xl font-semibold tabular">{f.value}</span>
              <span className="text-sm leading-relaxed text-ink-soft">{tx(lang, f.line)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <MarketTabs />
      <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-paper-muted p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-lg font-semibold">{tx(lang, { ar: "أين تقع أنت من هذه الأرقام؟", en: "Where do you sit in these figures?" })}</span>
          <span className="text-muted-foreground">{tx(lang, { ar: "أربعة أسئلة وتعرف قيمتك التقديرية وشريحتك في السوق.", en: "Four questions and you know your estimated value and tier." })}</span>
        </div>
        <Button render={<Link href="/market-value" />} className="h-12 shrink-0 rounded-full px-6">
          {tx(lang, { ar: "احسب قيمتك", en: "Work out your value" })} {lang === "ar" ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
        </Button>
      </div>
    </div>
  )
}

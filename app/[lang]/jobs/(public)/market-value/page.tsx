import type { Metadata } from "next"
import Link from "next/link"
import { Check } from "lucide-react"
import { QuickCalculator } from "@/components/education/quick-value"
import { MARKET_SOURCE } from "@/lib/data"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "حاسبة القيمة السوقية" }

const TRUST = [
  { ar: "محسوبة بشفافية بعوامل معلنة وواضحة.", en: "Worked out transparently, from stated factors." },
  { ar: "مبنية على السوق السعودي وشرائح رواتبه ومستهدفات رؤية 2030.", en: "Built on the Saudi market, its salary bands and Vision 2030 targets." },
  { ar: "محاكٍ قبل أن تستثمر يوضح أثر الشهادات والمهارات.", en: "A simulator before you invest, showing what certificates and skills add." },
  { ar: "وظائف مطابقة لتقييمك، لا قوائم عامة.", en: "Jobs matched to your value, not generic lists." },
]

/** The quick estimate lives only here; the full value lives on /me/market-value. */
export default async function MarketValuePage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-8 md:px-8 md:py-14">
      <header className="flex max-w-2xl flex-col gap-3">
        <span className="text-sm text-muted-foreground">{tx(lang, { ar: "اعرف قيمتك قبل أن تفاوض", en: "Know your value before you negotiate" })}</span>
        <h1 className="text-[2rem] font-semibold leading-tight md:text-5xl">{tx(lang, { ar: "احسب قيمتك السوقية بنفسك", en: "Work out your market value yourself" })}</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "أربعة أسئلة، وتقدير فوري يتنقل بين شرائح السوق. بلا تسجيل.", en: "Four questions and an instant estimate that moves across the market's tiers. No sign-up." })}</p>
      </header>
      <QuickCalculator />
      <div className="flex flex-col gap-6 border-t pt-8">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map((x) => (
            <li key={x.en} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-soft">
              <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />
              {tx(lang, x)}
            </li>
          ))}
        </ul>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {tx(lang, MARKET_SOURCE)} ·{" "}
          <Link href="/market" className="underline underline-offset-4 hover:text-foreground">{tx(lang, { ar: "اطّلع على مؤشرات السوق", en: "See the market indicators" })}</Link>
        </p>
      </div>
    </div>
  )
}

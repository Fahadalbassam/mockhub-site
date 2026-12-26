"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLang, useT } from "@/components/providers/lang"
import { CITIES, MARKET_SOURCE, SALARY_BY_CITY, SALARY_BY_EXPERIENCE } from "@/lib/data"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Row = { key: string; label: React.ReactNode; value: number; mine: boolean }

/** Plain horizontal bars: label, bar, figure. Small enough for a side column, no chart library. */
function Bars({ rows, caption }: { rows: Row[]; caption: string }) {
  const lang = useLang()
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <table className="w-full border-separate border-spacing-y-1.5 text-sm">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key}>
            <th scope="row" className={cn("pe-4 text-start font-normal whitespace-nowrap text-muted-foreground", r.mine && "font-medium text-foreground")}>{r.label}</th>
            <td className="w-full" aria-hidden>
              <span className="block h-2 rounded-full bg-muted dark:bg-muted/60">
                <span className={cn("block h-full rounded-full", r.mine ? "bg-primary" : "bg-stone/45")} style={{ width: `${Math.round((r.value / max) * 100)}%` }} />
              </span>
            </td>
            <td className={cn("ps-3 text-end tabular whitespace-nowrap", r.mine ? "font-semibold" : "text-muted-foreground")}>{num(lang, r.value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Salaries by experience and by city, with one line on what it means for the reader. */
export function SalaryGlance({ level, city }: { level: number; city?: string }) {
  const tr = useT()
  const lang = useLang()
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const here = SALARY_BY_EXPERIENCE[level]
  const next = SALARY_BY_EXPERIENCE[level + 1]
  const lift = next ? Math.round(((next.salary - here.salary) / here.salary) * 100) : 0
  const cityRow = SALARY_BY_CITY.find((c) => c.city.en === CITIES[city as keyof typeof CITIES]?.en) ?? SALARY_BY_CITY.find((c) => c.city.en === "Khobar")!
  const meaning = (text: string) => (
    <div className="flex flex-col justify-between gap-3 border-t pt-4 md:border-t-0 md:border-s md:ps-6 md:pt-0">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs text-muted-foreground">{tr({ ar: "ماذا يعني هذا", en: "What this means" })}</span>
        <p className="text-sm leading-relaxed">{text}</p>
      </div>
      <Link href="/me/market-value" className="flex min-h-10 items-center gap-1 self-start text-sm font-medium hover:underline hover:underline-offset-4">
        {tr({ ar: "احسب قيمتك بدقة", en: "Work out your exact value" })} <Go className="size-4" />
      </Link>
    </div>
  )
  return (
    <section className="flex flex-col gap-3" aria-labelledby="salary-title">
      <h2 id="salary-title" className="text-lg font-semibold">{tr({ ar: "الرواتب في السوق", en: "Salaries in the market" })}</h2>
      <div className="rounded-3xl border bg-card p-5">
        <Tabs defaultValue="exp">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="exp">{tr({ ar: "حسب الخبرة", en: "By experience" })}</TabsTrigger>
              <TabsTrigger value="city">{tr({ ar: "حسب المدينة", en: "By city" })}</TabsTrigger>
            </TabsList>
            <span className="text-xs text-muted-foreground">{tr({ ar: "متوسط شهري بالريال", en: "Monthly average, SAR" })}</span>
          </div>
          <TabsContent value="exp" className="grid gap-4 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-6">
            <Bars caption={tr({ ar: "متوسط الراتب حسب سنوات الخبرة", en: "Average salary by years of experience" })} rows={SALARY_BY_EXPERIENCE.map((d, i) => ({ key: d.years.en, label: <><bdi dir="ltr">{d.years.en}</bdi> {tr({ ar: "سنوات", en: "years" })}</>, value: d.salary, mine: i === level }))} />
            {meaning(next
              ? tr({ ar: `أنت في الشريحة المميزة. الانتقال إلى الشريحة التالية يرفع المتوسط نحو ${num(lang, lift)}%.`, en: `You're on the highlighted bar. The next band pays about ${lift}% more.` })
              : tr({ ar: "أنت في أعلى شرائح الخبرة.", en: "You're in the top experience band." }))}
          </TabsContent>
          <TabsContent value="city" className="grid gap-4 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-6">
            <Bars caption={tr({ ar: "متوسط الراتب حسب المدينة", en: "Average salary by city" })} rows={SALARY_BY_CITY.map((d) => ({ key: d.city.en, label: tr(d.city), value: d.salary, mine: d === cityRow }))} />
            {meaning(tr({ ar: `المميز ${cityRow.city.ar}. المتوسط هنا لكل المجالات، وقيمتك تحسب مجالك وخبرتك أيضاً.`, en: `The highlighted bar is ${cityRow.city.en}. This averages every field; your value also counts your field and experience.` }))}
          </TabsContent>
        </Tabs>
        <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">{tr(MARKET_SOURCE)}</p>
      </div>
    </section>
  )
}

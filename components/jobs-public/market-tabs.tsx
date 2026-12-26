"use client"

import * as React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarsChart } from "@/components/charts/lazy"
import { useLang, useT } from "@/components/providers/lang"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { DEMANDED_SKILLS, EMERGING_SKILLS, MARKET_SOURCE, ROLE_SALARIES, SALARY_BY_CITY, SALARY_BY_EXPERIENCE, SECTOR_SHARE } from "@/lib/data"


/** A tab strip that fades at its end edge while more tabs are hidden past it. */
function useEdgeFade<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [more, setMore] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setMore(Math.abs(el.scrollLeft) + el.clientWidth < el.scrollWidth - 2)
    check()
    el.addEventListener("scroll", check, { passive: true })
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => { el.removeEventListener("scroll", check); ro.disconnect() }
  }, [])
  return [ref, more] as const
}

const YEARS = [
  { id: "y2024", label: "2024" },
  { id: "y2025", label: "2025" },
  { id: "y2026", label: "2026" },
] as const
type YearKey = (typeof YEARS)[number]["id"]

/** Role salaries for one year at a time, with the change since 2024 for every role. */
function RoleSalaries() {
  const tr = useT()
  const lang = useLang()
  const [year, setYear] = React.useState<YearKey>("y2026")
  const sar = tr({ ar: "ر.س", en: "SAR" })
  const growth = (r: (typeof ROLE_SALARIES)[number]) => Math.round(((r.y2026 - r.y2024) / r.y2024) * 100)
  const fastest = ROLE_SALARIES.reduce((a, b) => (growth(b) > growth(a) ? b : a))
  const label = YEARS.find((y) => y.id === year)!.label
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1.5" role="radiogroup" aria-label={tr({ ar: "السنة", en: "Year" })}>
        {YEARS.map((y) => (
          <button key={y.id} type="button" role="radio" aria-checked={year === y.id} onClick={() => setYear(y.id)} className={cn("h-10 rounded-full border px-4 text-sm tabular", year === y.id ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>{y.label}</button>
        ))}
      </div>
      <BarsChart horizontal unit={sar} data={ROLE_SALARIES.map((r) => ({ label: tr(r.role), value: r[year], highlight: r === fastest }))} height={300} values />
      <p className="text-muted-foreground">
        {lang === "ar"
          ? `متوسط الراتب الشهري ${label}. ${fastest.role.ar} الأعلى نمواً منذ 2024 (+${growth(fastest)}%).`
          : `Average monthly salary, ${label}. ${fastest.role.en} has grown fastest since 2024 (+${growth(fastest)}%).`}
      </p>
      {/* Phones: role, the chosen year and the change, in one view; the other years show from sm up. */}
      <div className="overflow-x-auto">
        <table className="w-full text-[0.8125rem] sm:min-w-[28rem] sm:text-sm">
          <caption className="sr-only">{tr({ ar: "رواتب الأدوار 2024–2026", en: "Role salaries 2024–2026" })}</caption>
          <thead>
            <tr className="border-b text-muted-foreground">
              <th scope="col" className="py-2 text-start font-medium">{tr({ ar: "الدور", en: "Role" })}</th>
              {YEARS.map((y) => <th key={y.id} scope="col" className={cn("py-2 ps-2 text-end font-medium tabular", y.id === year ? "text-foreground" : "max-sm:hidden")}>{y.label}</th>)}
              <th scope="col" className="py-2 ps-2 text-end font-medium">{tr({ ar: "التغير", en: "Change" })}</th>
            </tr>
          </thead>
          <tbody>
            {ROLE_SALARIES.map((r) => (
              <tr key={r.role.en} className="border-b last:border-0">
                <th scope="row" className="py-2.5 text-start font-normal">{tr(r.role)}</th>
                {YEARS.map((y) => <td key={y.id} className={cn("py-2.5 ps-2 text-end tabular", y.id === year ? "font-semibold" : "text-muted-foreground max-sm:hidden")}>{num(lang, r[y.id])}</td>)}
                <td className="py-2.5 ps-2 text-end tabular"><span dir="ltr">+{growth(r)}%</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">{tr({ ar: "بالريال شهرياً. التغير من 2024 إلى 2026.", en: "Riyals per month. Change from 2024 to 2026." })}</p>
    </div>
  )
}

export function MarketTabs() {
  const tr = useT()
  const lang = useLang()
  const [stripRef, stripMore] = useEdgeFade<HTMLDivElement>()
  const sar = tr({ ar: "ر.س", en: "SAR" })
  const tabs = [
    { id: "roles", label: { ar: "رواتب الأدوار", en: "Role salaries" }, note: null, chart: <RoleSalaries /> },
    { id: "exp", label: { ar: "حسب الخبرة", en: "By experience" }, note: { ar: "يتضاعف الراتب تقريباً بين السنة الأولى والسنة السابعة.", en: "Pay roughly doubles between year one and year seven." }, chart: <BarsChart unit={sar} data={SALARY_BY_EXPERIENCE.map((r) => ({ label: lang === "ar" && r.years.ar.startsWith("+") ? `أكثر من ${r.years.ar.slice(1)}` : `\u2066${tr(r.years)}\u2069`, value: r.salary }))} values /> },
    { id: "city", label: { ar: "حسب المدينة", en: "By city" }, note: { ar: "الظهران والرياض في المقدمة بسبب قطاعي الطاقة والتقنية.", en: "Dhahran and Riyadh lead, driven by energy and technology." }, chart: <BarsChart unit={sar} data={SALARY_BY_CITY.map((r, i) => ({ label: tr(r.city), value: r.salary, highlight: i === 1 }))} values /> },
    { id: "skills", label: { ar: "المهارات المطلوبة", en: "Skills in demand" }, note: { ar: "نسبة الإعلانات التي تطلب كل مهارة.", en: "Share of job posts that ask for each skill." }, chart: <BarsChart horizontal unit="%" data={DEMANDED_SKILLS.map((s, i) => ({ label: s.skill, value: s.share, highlight: i === 0 }))} values /> },
    { id: "emerging", label: { ar: "مهارات رؤية 2030", en: "Vision 2030 skills" }, note: { ar: "نمو الطلب خلال عام واحد.", en: "Growth in demand over one year." }, chart: <BarsChart horizontal unit="%" data={EMERGING_SKILLS.map((s, i) => ({ label: tr(s.skill), value: s.growth, highlight: i === 0 }))} values height={300} /> },
    { id: "sectors", label: { ar: "حصة القطاعات", en: "Sector share" }, note: { ar: "حصة كل قطاع من التوظيف على المنصة.", en: "Each sector's share of hiring on the platform." }, chart: <BarsChart unit="%" data={SECTOR_SHARE.map((s, i) => ({ label: tr(s.sector), value: s.share, highlight: i === 0 }))} values /> },
  ]
  return (
    <div className="rounded-3xl border bg-card p-5 md:p-6">
      <Tabs defaultValue="roles">
        <TabsList ref={stripRef} className={cn("mb-5 w-full justify-start scroll-strip", stripMore && "rtl:[mask-image:linear-gradient(to_right,transparent,black_3rem)] ltr:[mask-image:linear-gradient(to_left,transparent,black_3rem)]")}>
          {tabs.map((t) => <TabsTrigger key={t.id} value={t.id}>{tr(t.label)}</TabsTrigger>)}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t.id} value={t.id} className="flex flex-col gap-3">
            {t.chart}
            {t.note && (
              <div className="flex flex-col gap-1 rounded-2xl bg-muted/70 px-4 py-3.5">
                <span className="text-xs font-medium text-muted-foreground">{tr({ ar: "ما يعنيه هذا", en: "What this means" })}</span>
                <p className="leading-relaxed">{tr(t.note)}</p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
      <p className="mt-4 text-xs text-muted-foreground/80">{tr(MARKET_SOURCE)}</p>
    </div>
  )
}

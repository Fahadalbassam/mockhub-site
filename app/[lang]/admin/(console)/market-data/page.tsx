import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { AdminHeader } from "@/components/admin/parts"
import { MarketDataAdmin } from "@/components/admin/market-data-admin"
import { MARKET_PROVIDER_LIST } from "@/lib/data/admin-market"
import { readMarket } from "@/lib/server/market-store"
import { AdvertSources, SalaryBandsAdmin } from "@/components/admin/education-market"
import { getDecision } from "@/lib/server/events"
import { SALARY_BANDS_TABLE } from "@/lib/data/education"

export const metadata = { title: "بيانات السوق" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("market-data"))) return <NotForRole lang={lang} />
  const records = await readMarket()
  let bands = SALARY_BANDS_TABLE.map(({ major, p10, p25, p50, p75, p90 }) => ({ major, p10, p25, p50, p75, p90 }))
  try {
    const saved = JSON.parse((await getDecision("bands")) ?? "null")
    if (Array.isArray(saved) && saved.length) bands = saved
  } catch {}
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "بيانات السوق والرواتب", en: "Market and salary data" }} line={{ ar: "مصادر حاسبة القيمة السوقية ومؤشرات السوق: مزامنة، تحديث، ورفع CSV. كل عملية تُسجّل في سجل التدقيق.", en: "The sources behind the market value calculator and market indicators: sync, refresh and CSV upload. Every operation goes to the audit log." }} />
      <div className="flex flex-col gap-10">
        <MarketDataAdmin providers={MARKET_PROVIDER_LIST} initial={records} />
        <SalaryBandsAdmin initial={bands} />
        <AdvertSources />
      </div>
    </>
  )
}

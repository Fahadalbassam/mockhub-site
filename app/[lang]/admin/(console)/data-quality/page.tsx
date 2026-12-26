import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader, SimpleTable } from "@/components/admin/parts"
import { DATA_QUALITY } from "@/lib/admin-data"

export const metadata = { title: "الجامعات وجودة البيانات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("data-quality"))) return <NotForRole lang={lang} />
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "الجامعات وجودة البيانات", en: "Universities and data quality" }} line={{ ar: "حداثة قوائم الخريجين ونسبة الاستجابة لاستبيانات المتابعة. لا يظهر رقم وراءه أقل من 10 أشخاص.", en: "How fresh graduate lists are and check-in response rates. No figure shows with fewer than 10 people behind it." }} />
      <SimpleTable head={[tx(lang, { ar: "الجامعة", en: "University" }), tx(lang, { ar: "قائمة الخريجين", en: "Graduate list" }), tx(lang, { ar: "استجابة المتابعة", en: "Check-in response" }), tx(lang, { ar: "ملاحظة", en: "Flag" })]} rows={DATA_QUALITY.map((d) => [tx(lang, d.uni), tx(lang, d.list), `${d.checkins}%`, d.flag ? tx(lang, d.flag) : "—"])} />
    </>
  )
}

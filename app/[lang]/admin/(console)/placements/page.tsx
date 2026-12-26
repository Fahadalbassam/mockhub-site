import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader, SimpleTable } from "@/components/admin/parts"
import { PLACEMENTS } from "@/lib/admin-data"

export const metadata = { title: "التوظيف والتدريب" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("placements"))) return <NotForRole lang={lang} />
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "التوظيف والتدريب", en: "Hires and placements" }} line={{ ar: "كل «تم التوظيف» تسجله شركة يغذي مؤشرات الجامعة تلقائياً.", en: "Every hire a company records feeds the university's figures automatically." }} />
      <SimpleTable head={[tx(lang, { ar: "الشخص", en: "Person" }), tx(lang, { ar: "الجهة", en: "Where" }), tx(lang, { ar: "الجامعة", en: "University" }), tx(lang, { ar: "النوع", en: "Type" }), tx(lang, { ar: "التاريخ", en: "Date" })]} rows={PLACEMENTS.map((p) => [tx(lang, p.who), tx(lang, p.where), tx(lang, p.uni), tx(lang, p.kind), tx(lang, p.when)])} />
    </>
  )
}

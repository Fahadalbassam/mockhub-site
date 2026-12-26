import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import Link from "next/link"
import { AdminHeader, SimpleTable } from "@/components/admin/parts"
import { SAUDI_UNIVERSITIES } from "@/lib/data/saudi-universities"

export const metadata = { title: "التقارير" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("reports"))) return <NotForRole lang={lang} />
  const rows = [
    [tx(lang, { ar: "تقرير التوظيف الشهري", en: "Monthly hiring report" }), tx(lang, { ar: "نوفمبر 2026", en: "November 2026" }), "PDF"],
    [tx(lang, { ar: "مؤشرات الجامعات الشريكة", en: "Partner university figures" }), tx(lang, { ar: "الربع الثالث 2026", en: "Q3 2026" }), "CSV"],
    [tx(lang, { ar: "نشاط سيرة والستاندات", en: "Seerah and stand activity" }), tx(lang, { ar: "نوفمبر 2026", en: "November 2026" }), "PDF"],
  ]
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "التقارير", en: "Reports" }} />
      <SimpleTable head={[tx(lang, { ar: "التقرير", en: "Report" }), tx(lang, { ar: "الفترة", en: "Period" }), tx(lang, { ar: "الصيغة", en: "Format" })]} rows={rows} />
      <h2 className="mb-3 mt-10 text-lg font-semibold">{tx(lang, { ar: "تقرير أثر الجامعة", en: "University impact report" })}</h2>
      <p className="mb-4 text-sm text-muted-foreground">{tx(lang, { ar: "مسار الأثر والمؤشرات والقيمة السوقية للخريجين في ملف واحد، لمكتب الجامعة ولعروض موك هب.", en: "The impact path, indicators and graduates' value in one file, for the university office and MockHub's pitches." })}</p>
      <SimpleTable
        head={[tx(lang, { ar: "الجامعة", en: "University" }), tx(lang, { ar: "الفترة", en: "Period" }), tx(lang, { ar: "الصيغة", en: "Format" })]}
        rows={SAUDI_UNIVERSITIES.filter((u) => u.status === "active").map((u) => [
          <Link key={u.id} href={`/reports/impact?u=${u.id}`} className="font-medium underline-offset-4 hover:underline">{tx(lang, u.name)}</Link>,
          tx(lang, { ar: "دفعة 2026", en: "Class of 2026" }),
          "PDF",
        ])}
      />
    </>
  )
}

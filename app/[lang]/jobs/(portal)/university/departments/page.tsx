import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { DepartmentsManager } from "@/components/university/departments"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الأقسام والبرامج" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الأقسام والبرامج", en: "Departments and programmes" })} description={tx(lang, { ar: "الأقسام التي تُحتسب عليها مؤشرات التوظيف.", en: "The departments employment figures are counted by." })} />
      <DepartmentsManager />
    </>
  )
}

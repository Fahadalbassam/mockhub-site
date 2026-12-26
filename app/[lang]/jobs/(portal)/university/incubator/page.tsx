import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { UniversityIncubator } from "@/components/university/incubator"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "حاضنة المنشآت" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "حاضنة المنشآت", en: "Incubated companies" })} description={tx(lang, { ar: "الشركات الناشئة التي تخرجت من حاضنة الجامعة.", en: "Startups that graduated from the university's incubator." })} />
      <UniversityIncubator />
    </>
  )
}

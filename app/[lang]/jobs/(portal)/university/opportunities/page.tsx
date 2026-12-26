import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { UniversityOpportunities } from "@/components/university/opportunities"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الفرص والشراكات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الفرص والشراكات", en: "Opportunities and partnerships" })} description={tx(lang, { ar: "وظائف وتدريب مفتوحة لطلابكم، شاركوها معهم.", en: "Jobs and training open to your students; share them." })} />
      <UniversityOpportunities />
    </>
  )
}

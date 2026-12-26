import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { InvestorDocuments } from "@/components/investor/investor"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "المستندات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "المستندات", en: "Documents" })} description={tx(lang, { ar: "الاتفاقيات والتقارير الخاصة باستثماراتك.", en: "Agreements and reports for your investments." })} />
      <InvestorDocuments />
    </>
  )
}

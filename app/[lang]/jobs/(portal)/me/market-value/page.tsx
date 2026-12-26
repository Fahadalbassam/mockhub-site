import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { MarketValueFlow } from "@/components/me/market-value"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "قيمتي السوقية" }

export default async function MarketValuePage({ params }: PageProps<"/[lang]/jobs/me/market-value">) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader
        title={tx(lang, { ar: "قيمتي السوقية", en: "My market value" })}
        description={tx(lang, { ar: "كم يستحق عملك في السوق السعودي، ولماذا، وكيف ترفعه.", en: "What your work is worth in the Saudi market, why, and how to raise it." })}
      />
      <MarketValueFlow />
    </>
  )
}

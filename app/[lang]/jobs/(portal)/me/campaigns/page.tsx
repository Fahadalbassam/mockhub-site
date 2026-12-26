import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { CampaignList } from "@/components/campaigns/campaign-list"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "حملاتي" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "حملاتي", en: "My campaigns" })} description={tx(lang, { ar: "سوّق نفسك للشركات: متاح للعمل، مشاريعك، شهاداتك، ومقالاتك.", en: "Market yourself to companies: open to work, your projects, certificates and articles." })} />
      <CampaignList owner="individual" />
    </>
  )
}

import { Suspense } from "react"
import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { CompanyCampaigns } from "@/components/company/campaigns"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "حملات الاستقطاب" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "حملات الاستقطاب", en: "Recruitment campaigns" })} description={tx(lang, { ar: "حملات تصل إلى لوحات المرشحين مباشرة، ولكل حملة مسارها.", en: "Campaigns that reach candidates' dashboards directly, each with its own pipeline." })} />
      <Suspense><CompanyCampaigns /></Suspense>
    </>
  )
}

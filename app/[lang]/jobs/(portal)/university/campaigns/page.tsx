import { Suspense } from "react"
import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ThesisCampaigns } from "@/components/university/theses"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "حملات الأطروحات والابتكار" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "حملات الأطروحات والابتكار", en: "Thesis and innovation campaigns" })} description={tx(lang, { ar: "أبحاث وبراءات جاهزة للشراكة والترخيص.", en: "Research and patents ready for partnership and licensing." })} />
      <Suspense><ThesisCampaigns /></Suspense>
    </>
  )
}

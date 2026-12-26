import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { UniversityCoop } from "@/components/university/coop"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "التدريب التعاوني" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "التدريب التعاوني", en: "Co-op" })} description={tx(lang, { ar: "المتدربون وجهات التدريب والزيارات والسجلات.", en: "Trainees, providers, visits and logs." })} />
      <UniversityCoop />
    </>
  )
}

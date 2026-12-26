import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { SupervisorEvaluations } from "@/components/supervisor/evaluations"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "تقييمات التدريب" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "تقييمات التدريب", en: "Co-op evaluations" })} description={tx(lang, { ar: "تقييم منتصف التدريب والتقييم النهائي لكل متدرب. يصل ما ترسله إلى مكتب الجامعة.", en: "A mid-term and a final evaluation for each trainee. What you send reaches the university office." })} />
      <SupervisorEvaluations />
    </>
  )
}

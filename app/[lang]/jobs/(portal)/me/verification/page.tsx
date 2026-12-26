import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { VerificationPage } from "@/components/me/verification"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "التوثيق الأكاديمي" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "التوثيق الأكاديمي", en: "Credential verification" })} description={tx(lang, { ar: "اطلب من جامعتك توثيق شهادتك أو قيدك، لتراه الشركات موثقاً.", en: "Ask your university to verify your degree or enrolment, so companies see it verified." })} />
      <VerificationPage />
    </>
  )
}

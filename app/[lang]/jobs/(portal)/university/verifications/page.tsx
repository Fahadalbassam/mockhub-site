import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { VerificationsQueue } from "@/components/university/verifications"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "التوثيق الأكاديمي" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "التوثيق الأكاديمي", en: "Credential verification" })} description={tx(lang, { ar: "طلبات التحقق من شهادات الخريجين وإفادات القيد.", en: "Requests to verify graduates' certificates and enrolment letters." })} />
      <VerificationsQueue />
    </>
  )
}

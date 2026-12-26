import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { InstitutionProfile } from "@/components/university/profile"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الملف المؤسسي" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الملف المؤسسي", en: "Institution profile" })} description={tx(lang, { ar: "هوية الجامعة كما تظهر في صفحتها العامة.", en: "The university's identity as shown on its public page." })} />
      <InstitutionProfile />
    </>
  )
}

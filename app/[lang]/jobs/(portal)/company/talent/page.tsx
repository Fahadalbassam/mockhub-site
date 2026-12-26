import { Suspense } from "react"
import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { TalentBrowser } from "@/components/company/talent"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "استكشاف الكفاءات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "استكشاف الكفاءات", en: "Explore talent" })} description={tx(lang, { ar: "ملفات مرئية للشركات الموثقة. ادعُ من يناسبك للتقديم.", en: "Profiles visible to verified companies. Invite the right people to apply." })} />
      <Suspense><TalentBrowser /></Suspense>
    </>
  )
}

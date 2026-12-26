import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { MembersManager } from "@/components/company/members"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الفريق" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الفريق", en: "Team members" })} description={tx(lang, { ar: "زملاؤك في التوظيف وصلاحياتهم.", en: "Your recruiting colleagues and their roles." })} />
      <MembersManager />
    </>
  )
}

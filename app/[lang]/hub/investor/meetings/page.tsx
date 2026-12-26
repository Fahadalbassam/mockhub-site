import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { InvestorMeetings } from "@/components/investor/investor"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الاجتماعات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الاجتماعات", en: "Meetings" })} description={tx(lang, { ar: "اجتماعاتك مع فريق موك هب.", en: "Your meetings with MockHub's team." })} />
      <InvestorMeetings />
    </>
  )
}

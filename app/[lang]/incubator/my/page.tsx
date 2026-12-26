import type { Metadata } from "next"
import { MyApplication } from "@/components/incubator/my-application"
import { PartnerRequests } from "@/components/incubator/partner-requests"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "طلبي" }

export default async function MyPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <h1 className="mb-8 text-3xl font-semibold">{tx(lang, { ar: "طلبي في الحاضنة", en: "My incubator application" })}</h1>
      <MyApplication />
      <div className="mt-12"><PartnerRequests /></div>
    </div>
  )
}

import type { Metadata } from "next"
import { CompanyCampaignDetail } from "@/components/company/campaigns"
import { CAMPAIGNS } from "@/lib/data"

export const metadata: Metadata = { title: "حملة استقطاب" }
// Campaigns created in the browser have ids the build doesn't know; render them on request.
export const dynamicParams = true

export function generateStaticParams() {
  return CAMPAIGNS.filter((c) => c.owner === "company").map((c) => ({ id: c.id }))
}

export default async function Page({ params }: { params: Promise<{ lang: string; id: string }> }) {
  return <CompanyCampaignDetail id={(await params).id} />
}

import type { Metadata } from "next"
import { ResearchDetailView } from "@/components/research/research-detail"
import { CAMPAIGNS } from "@/lib/data"

export const metadata: Metadata = { title: "تفاصيل البحث" }

/** Campaigns saved on this browser (faculty submissions) have a page too. */
export const dynamicParams = true

export function generateStaticParams() {
  return CAMPAIGNS.filter((c) => c.owner === "university").map((c) => ({ id: c.id }))
}

export default async function Page({ params }: { params: Promise<{ lang: string; id: string }> }) {
  return <ResearchDetailView id={(await params).id} where="portal" />
}

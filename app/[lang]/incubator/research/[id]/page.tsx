import type { Metadata } from "next"
import { ResearchDetailView } from "@/components/research/research-detail"
import { RESEARCH } from "@/lib/data/education"

export const metadata: Metadata = { title: "تفاصيل البحث" }

/** Research a university publishes here later has a page too. */
export const dynamicParams = true

export function generateStaticParams() {
  return RESEARCH.map((r) => ({ id: r.id }))
}

export default async function Page({ params }: { params: Promise<{ lang: string; id: string }> }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <ResearchDetailView id={(await params).id} where="incubator" />
    </div>
  )
}

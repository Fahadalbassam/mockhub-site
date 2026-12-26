import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { SupervisorResearch } from "@/components/supervisor/research"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "البحث وحملات القسم" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "البحث وحملات القسم", en: "Research and department campaigns" })} description={tx(lang, { ar: "قدّم بحثك لمراجعة مكتب الجامعة، وتابع حملات أطروحات قسمك.", en: "Submit your research for the university office's review, and follow your department's thesis campaigns." })} />
      <SupervisorResearch />
    </>
  )
}

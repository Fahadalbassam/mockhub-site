import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { UniversityTeam } from "@/components/university/team"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الفريق" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الفريق", en: "Team" })} description={tx(lang, { ar: "من يعمل في مساحة الجامعة وبأي دور.", en: "Who works in the university workspace, and in which role." })} />
      <UniversityTeam />
    </>
  )
}

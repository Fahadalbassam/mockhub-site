import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { SkillGaps } from "@/components/university/skill-gaps"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "فجوات المهارات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "فجوات المهارات", en: "Skill gaps" })} description={tx(lang, { ar: "ما تقوله الشركات عن متدربيكم، مجمّعاً لكل برنامج. اختر خانة لترى الدليل.", en: "What companies say about your trainees, totalled per programme. Choose a cell to see the evidence." })} />
      <SkillGaps />
    </>
  )
}

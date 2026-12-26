import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { MyTeams } from "@/components/teams/my-teams"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "فرقي" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "فرقي", en: "My teams" })} description={tx(lang, { ar: "الفرق التي تقودها أو انضممت إليها.", en: "The teams you lead or joined." })} />
      <MyTeams />
    </>
  )
}

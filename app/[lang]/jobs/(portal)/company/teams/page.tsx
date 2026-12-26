import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { TeamsBrowser } from "@/components/company/teams-browser"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الفرق المهنية" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الفرق المهنية", en: "Professional teams" })} description={tx(lang, { ar: "فرق جاهزة لتنفيذ مشروع كامل.", en: "Ready-made teams for a whole project." })} />
      <TeamsBrowser />
    </>
  )
}

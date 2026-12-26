import { Suspense } from "react"
import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { CoopFile } from "@/components/me/coop"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "التدريب التعاوني" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "التدريب التعاوني", en: "Co-op" })} description={tx(lang, { ar: "ملف تدريبك: السجل الأسبوعي والساعات والمشرفون.", en: "Your co-op file: weekly log, hours and supervisors." })} />
      <Suspense><CoopFile /></Suspense>
    </>
  )
}

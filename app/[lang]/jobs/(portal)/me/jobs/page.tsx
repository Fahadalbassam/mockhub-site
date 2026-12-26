import { Suspense } from "react"
import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { JobsBrowser } from "@/components/jobs/jobs-browser"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "استكشاف الوظائف" }

export default async function MeJobs({ params }: PageProps<"/[lang]/jobs/me/jobs">) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "استكشاف الوظائف", en: "Explore jobs" })} description={tx(lang, { ar: "مرتبة حسب تطابقها مع ملفك وقيمتك السوقية.", en: "Sorted by how well they fit your profile and market value." })} />
      <Suspense><JobsBrowser base="/me/jobs" portal /></Suspense>
    </>
  )
}

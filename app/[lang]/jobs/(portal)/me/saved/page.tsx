import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { SavedJobs } from "@/components/me/saved"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الوظائف المحفوظة" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الوظائف المحفوظة", en: "Saved jobs" })} description={tx(lang, { ar: "وظائف حفظتها لتعود إليها.", en: "Jobs you saved to come back to." })} />
      <SavedJobs />
    </>
  )
}

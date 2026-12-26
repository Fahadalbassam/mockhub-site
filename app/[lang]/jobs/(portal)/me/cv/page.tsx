import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { CvPage } from "@/components/me/cv"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "السيرة الذاتية" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "السيرة الذاتية", en: "CV" })} description={tx(lang, { ar: "ارفع سيرتك واعرف مدى جاهزيتها لأنظمة الفرز وكيف تحسنها.", en: "Upload your CV, see how ready it is for screening systems and how to improve it." })} />
      <CvPage />
    </>
  )
}

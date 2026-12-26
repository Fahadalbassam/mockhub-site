import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { CompanyProfile } from "@/components/company/profile"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "ملف المنشأة" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "ملف المنشأة", en: "Company profile" })} description={tx(lang, { ar: "هذا ما يراه الباحثون عن عمل في صفحتكم.", en: "This is what job seekers see on your page." })} />
      <CompanyProfile />
    </>
  )
}

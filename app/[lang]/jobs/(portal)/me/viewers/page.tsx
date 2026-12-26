import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ProfileViewers } from "@/components/me/viewers"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "من شاهد ملفي" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "من شاهد ملفي", en: "Who viewed my profile" })} description={tx(lang, { ar: "الجهات التي فتحت ملفك، ومن أين وصلت إليه.", en: "Who opened your profile, and how they found it." })} />
      <ProfileViewers />
    </>
  )
}

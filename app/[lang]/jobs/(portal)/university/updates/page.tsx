import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { UpdatesManager } from "@/components/university/updates"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "التحديثات والمناهج" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "التحديثات والمناهج", en: "Updates and curricula" })} description={tx(lang, { ar: "ما تنشره الجامعة للطلاب والشركات.", en: "What the university publishes for students and companies." })} />
      <UpdatesManager />
    </>
  )
}

import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { SupervisorLogs } from "@/components/supervisor/supervisor"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "السجلات الأسبوعية" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "السجلات الأسبوعية", en: "Weekly logs" })} description={tx(lang, { ar: "اعتمد السجلات أو أعدها مع ملاحظة. الأقدم أولاً.", en: "Approve logs or return them with a note. Oldest first." })} />
      <SupervisorLogs />
    </>
  )
}

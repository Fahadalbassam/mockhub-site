import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { SupervisorVisits } from "@/components/supervisor/supervisor"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "المواعيد والزيارات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "المواعيد والزيارات", en: "Meetings and visits" })} description={tx(lang, { ar: "طلبات المتدربين أولاً، ثم المواعيد القادمة.", en: "Trainee requests first, then what's coming up." })} />
      <SupervisorVisits />
    </>
  )
}

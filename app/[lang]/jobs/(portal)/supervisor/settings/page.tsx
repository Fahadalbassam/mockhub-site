import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { SettingsPage } from "@/components/settings/settings-page"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الإعدادات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الإعدادات", en: "Settings" })} description={tx(lang, { ar: "التنبيهات والخصوصية والأمان والتفضيلات.", en: "Notifications, privacy, security and preferences." })} />
      <SettingsPage />
    </>
  )
}

import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ProfileEditor } from "@/components/me/profile"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الملف المهني" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الملف المهني", en: "Profile" })} description={tx(lang, { ar: "ما تراه الشركات عنك. عدّل أي جزء متى شئت.", en: "What companies see about you. Change any part whenever you like." })} />
      <ProfileEditor />
    </>
  )
}

import type { Metadata } from "next"
import Link from "next/link"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/page-header"
import { ApplicationsList } from "@/components/me/applications"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "طلباتي" }

export default async function ApplicationsPage({ params }: PageProps<"/[lang]/jobs/me/applications">) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "طلباتي", en: "My applications" })} description={tx(lang, { ar: "أين وصل كل طلب، وما الخطوة التالية.", en: "Where each application is, and what happens next." })} actions={<Button render={<Link href="/me/jobs" />} className="h-10 rounded-full px-5"><Search className="size-4" />{tx(lang, { ar: "ابحث عن وظيفة", en: "Find a job" })}</Button>} />
      <ApplicationsList />
    </>
  )
}

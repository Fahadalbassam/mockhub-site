import type { Metadata } from "next"
import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/page-header"
import { JobsManager } from "@/components/company/jobs-manager"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الوظائف" }

export default async function CompanyJobs({ params }: PageProps<"/[lang]/jobs/company/jobs">) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "الوظائف", en: "Jobs" })} description={tx(lang, { ar: "كل إعلاناتكم بحالاتها: مسودة، قيد المراجعة، نشطة، منتهية.", en: "All your posts by state: draft, under review, active, ended." })}
        actions={<Button render={<Link href="/company/jobs/new" />} className="h-11 rounded-full px-5"><Plus className="size-4" /> {tx(lang, { ar: "نشر وظيفة", en: "Post a job" })}</Button>}
      />
      <JobsManager />
    </>
  )
}

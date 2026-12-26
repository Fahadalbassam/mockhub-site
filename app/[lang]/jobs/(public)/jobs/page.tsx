import { Suspense } from "react"
import Link from "next/link"
import type { Metadata } from "next"
import { BarChart3 } from "lucide-react"
import { JobsBrowser } from "@/components/jobs/jobs-browser"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الوظائف" }

export default async function PublicJobs({ params }: PageProps<"/[lang]/jobs/jobs">) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "الوظائف", en: "Jobs" })}</h1>
          <p className="text-muted-foreground">{tx(lang, { ar: "وظائف من شركات سعودية موثقة، برواتب معلنة.", en: "Jobs from verified Saudi companies, with published salaries." })}</p>
        </div>
        <Link href="/market" className="flex min-h-11 w-fit items-center gap-2 rounded-full border bg-card px-4 text-sm hover:bg-muted"><BarChart3 className="size-4" />{tx(lang, { ar: "رواتب الأدوار في السوق", en: "Role salaries in the market" })}</Link>
      </div>
      {/* The list reads the address bar, so it fills in on the client; its space is held so the footer doesn't jump. */}
      <Suspense fallback={<div aria-hidden className="min-h-[90rem] md:min-h-[78rem]" />}><JobsBrowser base="/jobs" /></Suspense>
    </div>
  )
}

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JobDetail } from "@/components/jobs/job-detail"
import { jobById, JOBS } from "@/lib/data"
import { langOf } from "@/lib/page"

export function generateStaticParams() {
  return JOBS.map((j) => ({ id: j.id }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs/jobs/[id]">): Promise<Metadata> {
  const job = jobById((await params).id)
  return { title: job ? job.title.ar : "وظيفة" }
}

export default async function PublicJobDetail({ params }: PageProps<"/[lang]/jobs/jobs/[id]">) {
  const lang = await langOf(params)
  const job = jobById((await params).id)
  if (!job) notFound()
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <JobDetail job={job} lang={lang} base="/jobs" />
    </div>
  )
}

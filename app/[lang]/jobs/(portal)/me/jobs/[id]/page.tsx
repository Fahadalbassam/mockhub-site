import { notFound } from "next/navigation"
import { JobDetail } from "@/components/jobs/job-detail"
import { jobById, JOBS } from "@/lib/data"
import { langOf } from "@/lib/page"

export function generateStaticParams() {
  return JOBS.map((j) => ({ id: j.id }))
}

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs/me/jobs/[id]">) {
  const job = jobById((await params).id)
  return { title: job ? job.title.ar : "وظيفة" }
}

export default async function MeJobDetail({ params }: PageProps<"/[lang]/jobs/me/jobs/[id]">) {
  const lang = await langOf(params)
  const job = jobById((await params).id)
  if (!job) notFound()
  return <JobDetail job={job} lang={lang} base="/me/jobs" inPortal />
}

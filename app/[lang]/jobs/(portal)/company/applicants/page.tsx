import { Suspense } from "react"
import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ApplicantBoard } from "@/components/company/applicant-board"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "المتقدمون" }

export default async function ApplicantsPage({ params }: PageProps<"/[lang]/jobs/company/applicants">) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "المتقدمون", en: "Applicants" })} description={tx(lang, { ar: "حرّك كل متقدم بين المراحل. يرى المتقدم مرحلته في طلبه.", en: "Move each applicant between stages. Applicants see their stage in their application." })} />
      <Suspense><ApplicantBoard /></Suspense>
    </>
  )
}

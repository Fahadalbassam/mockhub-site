import { Suspense } from "react"
import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { GraduateOutcomes } from "@/components/university/outcomes"
import { StudentsDirectory } from "@/components/university/students"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "دليل الطلاب والخريجين" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "دليل الطلاب والخريجين", en: "Students and graduates" })} description={tx(lang, { ar: "طلاب الجامعة وخريجوها المرتبطون بها على موك هب، وأين وصلوا بعد التخرج.", en: "Your students and graduates linked to the university on MockHub, and where they got to after graduating." })} />
      <Suspense><StudentsDirectory /></Suspense>
      <GraduateOutcomes />
    </>
  )
}

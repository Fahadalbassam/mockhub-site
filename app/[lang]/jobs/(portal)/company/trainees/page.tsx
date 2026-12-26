import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { TraineeRating } from "@/components/company/trainee-rating"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "المتدربون" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "المتدربون", en: "Trainees" })} description={tx(lang, { ar: "طلاب التدريب التعاوني عندكم، وتقييماتهم بمهارات تخصصهم.", en: "Your co-op students, and their ratings on the skills of their major." })} />
      <TraineeRating />
    </>
  )
}

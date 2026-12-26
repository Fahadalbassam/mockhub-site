import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { ResearchSubmit } from "@/components/incubator/research-submit"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "قدّم بحثاً" }

export default async function SubmitResearchPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <Link href="/research" className="mb-4 flex min-h-11 w-fit items-center gap-1.5 text-muted-foreground hover:text-foreground"><Back className="size-4" />{tx(lang, { ar: "الأبحاث", en: "Research" })}</Link>
      <h1 className="mb-2 text-3xl font-semibold">{tx(lang, { ar: "قدّم بحثاً للحاضنة", en: "Submit research to the incubator" })}</h1>
      <p className="mb-8 text-muted-foreground">{tx(lang, { ar: "أربع خطوات قصيرة. يمكنك الحفظ والعودة لاحقاً.", en: "Four short steps. You can save and come back later." })}</p>
      <ResearchSubmit />
    </div>
  )
}

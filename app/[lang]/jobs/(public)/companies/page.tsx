import type { Metadata } from "next"
import { CompaniesBrowser } from "@/components/jobs-public/companies-browser"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الشركات" }

export default async function CompaniesPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "الشركات", en: "Companies" })}</h1>
        <p className="text-muted-foreground">{tx(lang, { ar: "تعرف على بيئات العمل قبل أن تقدّم.", en: "Get to know workplaces before you apply." })}</p>
      </div>
      <CompaniesBrowser />
    </div>
  )
}

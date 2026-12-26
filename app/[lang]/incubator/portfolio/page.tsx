import type { Metadata } from "next"
import { PortfolioBrowser } from "@/components/incubator/portfolio-browser"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "المحفظة" }

export default async function PortfolioPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <h1 className="mb-2 text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "المحفظة", en: "The portfolio" })}</h1>
      <p className="mb-8 text-muted-foreground">{tx(lang, { ar: "المشاريع والشركات التي احتضنتها موك هب والجامعات الشريكة، بنوعها: مخرجات معرفية أو تطبيقية.", en: "Projects and companies incubated by MockHub and partner universities, by type: knowledge or application outputs." })}</p>
      <PortfolioBrowser />
    </div>
  )
}

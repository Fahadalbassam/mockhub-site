import type { Metadata } from "next"
import { MyResearch } from "@/components/incubator/my-research"
import { ResearchList } from "@/components/incubator/research-list"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الأبحاث" }

export default async function ResearchPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <h1 className="mb-2 text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "أبحاث جاهزة للشراكة", en: "Research ready for partners" })}</h1>
      <p className="mb-8 max-w-[65ch] leading-relaxed text-muted-foreground">{tx(lang, { ar: "رسائل وبراءات اختراع من الجامعات الشريكة، مفتوحة للرعاية والترخيص والتجربة الميدانية. افتح أي بحث لترى جاهزيته واطلب الشراكة منه مباشرة.", en: "Theses and patents from partner universities, open to sponsorship, licensing and field trials. Open any of them to see how ready it is and send a request from there." })}</p>
      <ResearchList />
      <div className="mt-12"><MyResearch /></div>
    </div>
  )
}

import type { Metadata } from "next"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { PartnerForm } from "@/components/incubator/partner-form"
import { PartnerRequests } from "@/components/incubator/partner-requests"
import { langOf } from "@/lib/page"
import { siteUrl } from "@/lib/sites"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الشركاء" }

const STEPS = [
  { ar: "ترسل الطلب بنوع المشاركة التي تناسبك.", en: "You send a request with the kind of part you'd like to play." },
  { ar: "يتواصل معك فريق الحاضنة خلال أسبوعين لاجتماع تعارف.", en: "The incubator team gets in touch within two weeks for a first meeting." },
  { ar: "نتفق على دفعة أو مسار أو فريق، ونبدأ مع البرنامج التالي.", en: "We agree on a cohort, a track or a team, and start with the next programme." },
]

export default async function PartnersPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-12 md:px-8 lg:py-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl font-semibold">{tx(lang, { ar: "الشركاء والمستثمرون", en: "Partners and investors" })}</h1>
            <p className="max-w-[52ch] text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "جهات وشركات وخبراء يصنعون مع الحاضنة فرصاً حقيقية للمشاريع السعودية الناشئة: ببرنامج مشترك أو رعاية دفعة أو ساعات إرشاد.", en: "Organisations, companies and experts who build real chances for young Saudi projects with the incubator: through a joint programme, a sponsored cohort or mentoring hours." })}</p>
          </div>
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "كيف يسير الطلب", en: "How it goes" })}</h2>
            <ol className="flex flex-col">
              {STEPS.map((s, i) => (
                <li key={s.en} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < STEPS.length - 1 && <span aria-hidden className="absolute start-[0.6875rem] top-7 bottom-1 w-px bg-border" />}
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border bg-card text-xs font-medium tabular">{i + 1}</span>
                  <span className="text-sm leading-relaxed text-ink-soft">{tx(lang, s)}</span>
                </li>
              ))}
            </ol>
          </section>
          <a href={siteUrl("hub", "/investors")} className="group flex items-center justify-between gap-4 rounded-3xl border bg-card p-5 transition-colors hover:border-stone">
            <span className="flex flex-col gap-1">
              <span className="font-semibold">{tx(lang, { ar: "تريد الاستثمار في شركات المحفظة؟", en: "Looking to invest in the portfolio?" })}</span>
              <span className="text-sm text-muted-foreground">{tx(lang, { ar: "يبدأ المستثمرون باجتماع مع فريق موك هب. احجز موعداً.", en: "Investors start with a meeting with MockHub's team. Book a time." })}</span>
            </span>
            <Go className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-foreground ltr:group-hover:translate-x-0.5" aria-hidden />
          </a>
        </div>
        <PartnerForm />
      </div>
      <PartnerRequests compact />
    </div>
  )
}

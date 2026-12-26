import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { InvestorsStage } from "@/components/hub/investors-stage"
import { IncubatorMark, JobsMark, SeerahMark, RihlatiMark } from "@/components/brand/logos"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"

export const metadata: Metadata = { title: "المستثمرون" }

const STEPS = [
  { t: { ar: "اجتماع تعارف", en: "An introductory meeting" }, l: { ar: "نحو 45 دقيقة، مرئياً أو في مكتبنا بالرياض. نعرض موك هب ومنتجاتها وأرقامها، ونسمع ما يهمك.", en: "About 45 minutes, by video or at our Riyadh office. We walk you through MockHub, its products and figures, and hear what matters to you." } },
  { t: { ar: "دراسة واتفاق", en: "Review and agreement" }, l: { ar: "نشاركك المستندات التي تحتاجها للدراسة، ونتفق معاً على الشروط.", en: "We share the documents you need for your review, and we agree the terms together." } },
  { t: { ar: "مساحة المستثمر", en: "The investor space" }, l: { ar: "بعد أن تتحقق موك هب من الاستثمار تُفتح لك مساحة تتابع فيها التحديثات والمستندات ومواعيد الاجتماعات.", en: "Once MockHub verifies the investment, a space opens where you follow updates, documents and meetings." } },
]

const PORTFOLIO = [
  { mark: JobsMark, site: "jobs" as const, t: { ar: "وظائف موك هب", en: "MockHub Jobs" }, l: { ar: "منصة سعودية للعمل والمواهب، للأفراد والشركات والجامعات", en: "A Saudi platform for work and talent, for people, companies and universities" } },
  { mark: SeerahMark, site: "seerah" as const, t: { ar: "سيرة موك هب", en: "MockHub Seerah" }, l: { ar: "بطاقات NFC مهنية وستاند موك هب للمعارض والمداخل", en: "NFC career cards and the MockHub Stand for fairs and entrances" } },
  { mark: IncubatorMark, site: "incubator" as const, t: { ar: "حاضنة موك هب الرقمية", en: "MockHub Digital Incubator" }, l: { ar: "تحتضن المشاريع والأبحاث والشركات الناشئة", en: "Incubates projects, research and startups" } },
  { mark: RihlatiMark, site: "hub" as const, path: "/rihlati", t: { ar: "رحلاتي", en: "Rihlati" }, l: { ar: "منصة سياحة وسفر، تملك موك هب 50٪ منها عبر الحاضنة", en: "A travel and tourism platform; MockHub holds 50% through the incubator" } },
]

/** The meeting form card over the MockHub towers (SignInB), then how investing works and what's in the group. */
export default async function InvestorsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <>
      <InvestorsStage
        title={tx(lang, { ar: "استثمر مع موك هب", en: "Invest with MockHub" })}
        line={tx(lang, {
          ar: "نبدأ مع كل مستثمر باجتماع. بعد الاتفاق تُفتح له مساحة يتابع فيها استثماره وتحديثات المحفظة والمستندات.",
          en: "We start with every investor in a meeting. Once we agree, an investor space opens to follow the investment, portfolio updates and documents.",
        })}
      />

      <section className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-16 md:px-10 lg:py-20">
        <h2 className="text-3xl font-semibold">{tx(lang, { ar: "كيف يبدأ الاستثمار مع موك هب", en: "How investing with MockHub begins" })}</h2>
        <ol className="grid gap-px overflow-hidden rounded-3xl border bg-border md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t.en} className="flex flex-col gap-3 bg-card p-6 md:p-8">
              <span className="text-sm font-medium text-muted-foreground tabular">{i + 1}</span>
              <h3 className="text-xl font-semibold">{tx(lang, s.t)}</h3>
              <p className="max-w-[38ch] leading-relaxed text-muted-foreground">{tx(lang, s.l)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 md:px-10 lg:grid-cols-[1fr_1.6fr] lg:pb-24">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold">{tx(lang, { ar: "ما الذي تضمّه موك هب", en: "What MockHub is made of" })}</h2>
          <p className="max-w-md leading-relaxed text-muted-foreground">{tx(lang, { ar: "بدأت موك هب في الرياض عام 2021 مبادرةً محتضنة، وصارت في 2025 شركة تحتضن المشاريع. منتجاتها تحت نطاق واحد، وبياناتها داخل المملكة.", en: "MockHub began in Riyadh in 2021 as an incubated initiative and in 2025 became a company that incubates projects. Its products share one domain, and their data stays in the Kingdom." })}</p>
          <p className="text-sm text-muted-foreground">
            {tx(lang, { ar: "لديك سؤال؟ ", en: "Have a question? " })}
            <Link href="/contact" className="font-medium text-foreground underline-offset-4 hover:underline">{tx(lang, { ar: "تواصل معنا", en: "Contact us" })}</Link>
          </p>
          <Link href="/investor" className="group flex min-h-11 w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            {tx(lang, { ar: "مستثمر مع موك هب؟ ادخل مساحة المستثمر", en: "Already investing with MockHub? Open the investor space" })}
            <Arrow className="size-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden />
          </Link>
        </div>
        <ul className="flex flex-col divide-y border-y">
          {PORTFOLIO.map((p) => (
            <li key={p.t.en}>
              <a href={siteUrl(p.site, p.path ?? "/")} className="group flex items-center gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-paper-muted"><p.mark className="size-7" /></span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-semibold">{tx(lang, p.t)}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{tx(lang, p.l)}</span>
                </span>
                <Arrow className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground rtl:group-hover:-translate-x-0.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

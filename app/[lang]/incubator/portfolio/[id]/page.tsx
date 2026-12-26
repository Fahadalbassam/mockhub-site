import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { HexWatermark } from "@/components/brand/watermark"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { VENTURES } from "@/lib/data/incubator"
import { COMPANY_PROFILE, COMPANY_TYPES } from "@/lib/data/education"
import { langOf } from "@/lib/page"
import { siteUrl } from "@/lib/sites"
import { num, tx } from "@/lib/i18n"

export function generateStaticParams() {
  return VENTURES.map((v) => ({ id: v.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const v = VENTURES.find((x) => x.id === id)
  return { title: v ? v.name.ar : "مشروع" }
}

export default async function VenturePage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const lang = await langOf(params)
  const { id } = await params
  const v = VENTURES.find((x) => x.id === id)
  if (!v) notFound()
  const profile = COMPANY_PROFILE[v.id]
  const others = VENTURES.filter((x) => x.id !== v.id).slice(0, 3)
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const facts = [
    { l: { ar: "المرحلة", en: "Stage" }, v: tx(lang, v.stage) },
    { l: { ar: "التمويل", en: "Funding" }, v: tx(lang, v.funding) },
    { l: { ar: "وظائف أوجدتها", en: "Jobs created" }, v: num(lang, v.jobs) },
    { l: { ar: "الدفعة", en: "Cohort" }, v: v.cohort },
    ...(profile ? [{ l: { ar: "النوع", en: "Type" }, v: tx(lang, COMPANY_TYPES[profile.type]) }] : []),
  ]
  return (
    <div className="relative overflow-hidden">
      <HexWatermark className="top-0 h-full w-auto aspect-[152/124] ltr:-right-[12%] rtl:-left-[12%]" />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 md:px-8 md:py-14">
        <Link href="/portfolio" className="-mb-4 flex min-h-11 w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><Back className="size-4" aria-hidden />{tx(lang, { ar: "المحفظة", en: "Portfolio" })}</Link>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
          <div className="flex min-w-0 flex-col gap-6">
            <span className="text-sm text-muted-foreground">{tx(lang, v.field)} · {lang === "ar" ? `دفعة ${v.cohort}` : `${v.cohort} cohort`}</span>
            <h1 className="-mt-3 text-4xl font-semibold md:text-5xl">{tx(lang, v.name)}</h1>
            <p className="max-w-[60ch] text-xl leading-relaxed text-ink-soft">{tx(lang, v.line)}</p>
            <section className="flex max-w-[68ch] flex-col gap-4 border-t pt-6">
              <h2 className="text-lg font-semibold">{tx(lang, { ar: "القصة", en: "The story" })}</h2>
              {v.story.map((s, i) => <p key={i} className="text-lg leading-[1.9]">{tx(lang, s)}</p>)}
            </section>
          </div>
          <aside className="flex flex-col gap-5 rounded-3xl border bg-card p-6 lg:sticky lg:top-24 lg:self-start">
            <dl className="flex flex-col divide-y">
              {facts.map((f) => (
                <div key={f.l.en} className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
                  <dt className="text-sm text-muted-foreground">{tx(lang, f.l)}</dt>
                  <dd className="text-end font-medium tabular">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-2">
              <Button render={<a href={siteUrl("hub", "/investors")} />} className="h-12 rounded-full px-6">{tx(lang, { ar: "للمستثمرين: احجز اجتماعاً", en: "Investors: book a meeting" })}</Button>
              <Button render={<Link href="/partners" />} variant="outline" className="h-12 rounded-full px-6">{tx(lang, { ar: "اطلب شراكة", en: "Request a partnership" })}</Button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{tx(lang, { ar: "يرتب فريق الحاضنة اللقاء مع المؤسسين ويرد خلال أسبوعين.", en: "The incubator team sets up the meeting with the founders and replies within two weeks." })}</p>
          </aside>
        </div>
        <section className="flex flex-col gap-4 border-t pt-8">
          <h2 className="text-lg font-semibold">{tx(lang, { ar: "شركات أخرى في المحفظة", en: "More from the portfolio" })}</h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.id}>
                <Link href={`/portfolio/${o.id}`} className="group flex h-full flex-col gap-1.5 rounded-3xl border bg-card p-5 transition-colors hover:border-stone">
                  <span className="flex items-center justify-between gap-2 font-semibold">{tx(lang, o.name)}<Go className="size-4 text-muted-foreground group-hover:text-foreground" aria-hidden /></span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{tx(lang, o.line)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

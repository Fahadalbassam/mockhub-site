import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { IncubatorCellsField } from "@/components/scenes/lazy-scenes"
import { IncubatorMark } from "@/components/brand/logos"
import { Pattern } from "@/components/brand/pattern"
import { PROGRAMMES, VENTURES } from "@/lib/data/incubator"
import { langOf } from "@/lib/page"
import { num, tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "حاضنة موك هب الرقمية" }

const STEPS = [
  { t: { ar: "قدّم فكرتك", en: "Apply with your idea" }, l: { ar: "أربع خطوات قصيرة، وتُحفظ مسودة متى توقفت.", en: "Four short steps, saved as a draft whenever you stop." } },
  { t: { ar: "مراجعة ولقاء", en: "Review and a meeting" }, l: { ar: "يرد الفريق خلال أسبوعين، ثم لقاء قصير.", en: "The team replies within two weeks, then a short meeting." } },
  { t: { ar: "الدفعة", en: "The cohort" }, l: { ar: "مرشد، ومكان، ومنحة حسب المسار.", en: "A mentor, a place and a grant depending on the track." } },
  { t: { ar: "يوم العرض", en: "Showcase day" }, l: { ar: "أمام الشركاء والمستثمرين.", en: "In front of partners and investors." } },
]

export default async function IncubatorHome({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-2 pt-12 md:px-8 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-20">
        <div className="relative z-10 flex flex-col gap-7">
          <IncubatorMark className="h-12 w-24" />
          <h1 className="max-w-3xl text-[2.4rem] font-semibold leading-[1.15] md:text-[3.4rem]">{tx(lang, { ar: "نحتضن المشاريع والأبحاث التي تخدم سوق العمل", en: "We incubate the projects and research that serve the job market" })}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "من الرياض، مع جامعات المنطقة وشركاتها. فكرة أو شركة ناشئة أو بحث جاهز للتطبيق.", en: "From Riyadh, with the region's universities and companies. An idea, a startup or research ready to be applied." })}</p>
          <div className="flex flex-wrap gap-3">
            <Button render={<Link href="/apply" />} className="h-12 rounded-full px-7">{tx(lang, { ar: "قدّم الآن", en: "Apply now" })}</Button>
            <Button render={<Link href="/portfolio" />} variant="outline" className="h-12 rounded-full px-7">{tx(lang, { ar: "المحفظة", en: "The portfolio" })}</Button>
          </div>
          <dl className="mt-4 grid max-w-2xl grid-cols-3 gap-4">
            {[{ v: num(lang, 4), l: { ar: "دفعات", en: "cohorts" } }, { v: num(lang, 23), l: { ar: "مشروعاً", en: "projects" } }, { v: num(lang, 37), l: { ar: "وظيفة أوجدتها", en: "jobs created" } }].map((f) => (
              <div key={f.l.en} className="flex flex-col border-t pt-3"><dt className="text-sm text-muted-foreground">{tx(lang, f.l)}</dt><dd className="text-3xl font-semibold tabular">{f.v}</dd></div>
            ))}
          </dl>
        </div>
        </div>
        {/* The incubator's scene: the hexagon cells that flip to show its companies, borderless behind the end half */}
        <IncubatorCellsField className="h-[min(83vw,26rem)] lg:absolute lg:inset-y-0 lg:end-0 lg:h-auto lg:w-[56%]" />
      </section>

      <section id="programmes" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 pt-8 md:px-8 lg:pt-16">
        <h2 className="mb-8 text-3xl font-semibold">{tx(lang, { ar: "البرامج", en: "Programmes" })}</h2>
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
          {PROGRAMMES.map((p) => (
            <div key={p.id} className="flex w-[78%] shrink-0 snap-start flex-col gap-3 rounded-3xl border bg-card p-5 md:w-auto md:p-6">
              <span className="text-xl font-semibold">{tx(lang, p.title)}</span>
              <span className="text-muted-foreground">{tx(lang, p.who)} · {tx(lang, p.length)}</span>
              <ul className="mt-2 flex flex-col gap-2">{p.gives.map((g) => <li key={g.en} className="flex items-center gap-2.5"><span className="size-1.5 rounded-full bg-foreground" />{tx(lang, g)}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[var(--hp-bg)] text-[var(--hp-text)]">
        <Pattern name="hexDark" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 md:px-8">
          <h2 className="mb-8 text-3xl font-semibold">{tx(lang, { ar: "كيف يعمل", en: "How it works" })}</h2>
          <ol className="grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-4 md:gap-6">
            {STEPS.map((s, i) => (
              <li key={s.t.en} className="flex flex-col gap-2 border-t border-border pt-4">
                <span className="text-sm tabular text-[var(--hp-label)]">0{i + 1}</span>
                <span className="text-base font-semibold md:text-lg">{tx(lang, s.t)}</span>
                <span className="text-sm text-[var(--hp-label)] md:text-base">{tx(lang, s.l)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold">{tx(lang, { ar: "من المحفظة", en: "From the portfolio" })}</h2>
          <Link href="/portfolio" className="flex min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground">{tx(lang, { ar: "كل المشاريع", en: "All projects" })} <Go className="size-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {VENTURES.map((v) => (
            <Link key={v.id} href={`/portfolio/${v.id}`} className="flex flex-col gap-2 rounded-3xl border bg-card p-4 transition-colors hover:border-stone md:p-6">
              <span className="text-base font-semibold md:text-lg">{tx(lang, v.name)}</span>
              <span className="text-[0.8125rem] text-muted-foreground md:text-sm">{tx(lang, v.field)} · {lang === "ar" ? `دفعة ${v.cohort}` : `${v.cohort} cohort`}</span>
              <span className="text-[0.8125rem] leading-relaxed md:text-sm">{tx(lang, v.line)}</span>
              {v.mockhub && <span className="mt-auto w-fit rounded-full bg-sand-soft px-3 py-1 text-xs font-medium">{tx(lang, v.mockhub)}</span>}
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

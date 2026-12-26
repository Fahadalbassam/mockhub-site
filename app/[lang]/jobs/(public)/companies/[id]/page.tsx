import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { BadgeCheck } from "lucide-react"
import { CompanyMark, JobRow } from "@/components/jobs/job-row"
import { FollowButton } from "@/components/jobs-public/keep-buttons"
import { ShareLink } from "@/components/jobs-public/share-link"
import { CITIES, COMPANIES, JOBS, SECTORS, WORK_TYPES } from "@/lib/data"
import { langOf } from "@/lib/page"
import { num, sarRange, tx } from "@/lib/i18n"

export function generateStaticParams() {
  return COMPANIES.map((c) => ({ id: c.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: key } = await params
  const c = COMPANIES.find((x) => x.id === key)
  return { title: c ? c.name.ar : "شركة" }
}

export default async function CompanyPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const lang = await langOf(params)
  const { id: key } = await params
  const c = COMPANIES.find((x) => x.id === key)
  if (!c) notFound()
  const jobs = JOBS.filter((j) => j.company === c.id).sort((a, b) => a.days - b.days)
  const lo = jobs.length ? Math.min(...jobs.map((j) => j.salary[0])) : 0
  const hi = jobs.length ? Math.max(...jobs.map((j) => j.salary[1])) : 0
  const cities = [...new Set(jobs.map((j) => j.city))]
  const types = [...new Set(jobs.map((j) => j.type))]
  const applicants = jobs.reduce((n, j) => n + j.applicants, 0)
  const glance = [
    { label: { ar: "المجال", en: "Sector" }, value: tx(lang, SECTORS[c.sector]) },
    { label: { ar: "المقر", en: "Headquarters" }, value: tx(lang, CITIES[c.city]) },
    { label: { ar: "الحجم", en: "Size" }, value: tx(lang, c.size) },
    { label: { ar: "التأسيس", en: "Founded" }, value: num(lang, c.founded).replace(/[٬,]/g, "") },
    { label: { ar: "المتابعون", en: "Followers" }, value: num(lang, c.followers) },
  ]
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10 md:px-8 md:py-14">
      <header className="flex flex-col gap-5 border-b pb-8 md:flex-row md:items-center">
        <CompanyMark name={tx(lang, c.name)} className="size-20 rounded-3xl text-2xl" />
        <div className="flex flex-1 flex-col gap-2">
          <h1 className="flex items-center gap-2 text-3xl font-semibold md:text-4xl">{tx(lang, c.name)} {c.verified && <BadgeCheck className="size-6 shrink-0" aria-label={tx(lang, { ar: "موثقة", en: "Verified" })} />}</h1>
          <p className="text-muted-foreground">
            {tx(lang, SECTORS[c.sector])} · {tx(lang, CITIES[c.city])} · {jobs.length ? (lang === "ar" ? `${num(lang, jobs.length)} ${jobs.length > 2 ? "وظائف شاغرة" : jobs.length === 2 ? "وظيفتان شاغرتان" : "وظيفة شاغرة"}` : `${jobs.length} open ${jobs.length === 1 ? "job" : "jobs"}`) : tx(lang, { ar: "لا وظائف شاغرة الآن", en: "Not hiring right now" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FollowButton id={c.id} className="h-11 px-5" />
          <ShareLink path={`/companies/${c.id}`} />
        </div>
      </header>
      <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-12">
        <div className="flex min-w-0 flex-col gap-10">
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">{tx(lang, { ar: "عن الشركة", en: "About" })}</h2>
            <p className="max-w-[65ch] text-lg leading-relaxed text-ink-soft">{tx(lang, c.about)}</p>
          </section>
          <section className="flex flex-col gap-4" aria-labelledby="open-jobs">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="open-jobs" className="text-xl font-semibold">{tx(lang, { ar: "الوظائف الشاغرة", en: "Open jobs" })}</h2>
              {jobs.length > 0 && <span className="text-sm text-muted-foreground">{tx(lang, { ar: "الأحدث أولاً", en: "Newest first" })}</span>}
            </div>
            {jobs.length ? (
              <div className="grid gap-3">{jobs.map((j) => <JobRow key={j.id} job={j} lang={lang} href={`/jobs/${j.id}`} />)}</div>
            ) : (
              <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed px-6 py-12 text-center">
                <p className="max-w-sm text-muted-foreground">{tx(lang, { ar: "لا وظائف شاغرة الآن. تابع الشركة لنخبرك فور نشر وظيفة جديدة.", en: "No open jobs right now. Follow the company and we'll tell you as soon as one is posted." })}</p>
                <FollowButton id={c.id} className="h-11 px-5" />
              </div>
            )}
          </section>
        </div>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          {jobs.length > 0 && (
            <section className="flex flex-col gap-4 rounded-3xl bg-muted p-5" aria-labelledby="pay-here">
              <h2 id="pay-here" className="font-semibold">{tx(lang, { ar: "الرواتب المعلنة هنا", en: "Published pay here" })}</h2>
              <div className="flex flex-col gap-0.5">
                <span className="text-xl font-semibold tabular">{sarRange(lang, lo, hi)}</span>
                <span className="text-sm text-muted-foreground">{tx(lang, { ar: "شهرياً، من أقل وظيفة شاغرة إلى أعلاها", en: "a month, from the lowest open job to the highest" })}</span>
              </div>
              <ul className="flex flex-col gap-1.5 text-sm text-ink-soft">
                <li>{tx(lang, { ar: "يوظفون في", en: "Hiring in" })}: {cities.map((x) => tx(lang, CITIES[x])).join(lang === "ar" ? "، " : ", ")}</li>
                <li>{tx(lang, { ar: "أنواع الدوام", en: "Work types" })}: {types.map((x) => tx(lang, WORK_TYPES[x])).join(lang === "ar" ? "، " : ", ")}</li>
                <li><span className="tabular">{num(lang, applicants)}</span> {tx(lang, { ar: "متقدماً على وظائفهم الحالية", en: "applicants on their current jobs" })}</li>
              </ul>
              <Link href="/market" className="flex min-h-11 w-fit items-center text-sm font-medium underline underline-offset-4">{tx(lang, { ar: "قارنها برواتب السوق", en: "Compare with the market" })}</Link>
            </section>
          )}
          <section className="flex flex-col gap-3 rounded-3xl border bg-card p-5" aria-labelledby="glance">
            <h2 id="glance" className="font-semibold">{tx(lang, { ar: "نظرة سريعة", en: "At a glance" })}</h2>
            <dl className="flex flex-col divide-y text-sm">
              {glance.map((g) => (
                <div key={g.label.en} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{tx(lang, g.label)}</dt>
                  <dd className="text-end font-medium tabular">{g.value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {c.verified
                ? tx(lang, { ar: "موثقة: راجعت موك هب سجلها التجاري وعنوانها الوطني.", en: "Verified: MockHub checked its commercial registration and national address." })
                : tx(lang, { ar: "لم تكمل التوثيق بعد. تحقق من الشركة قبل مشاركة بياناتك.", en: "Not verified yet. Check the company before sharing your details." })}
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}

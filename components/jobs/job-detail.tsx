import Link from "next/link"
import { ArrowLeft, ArrowRight, BadgeCheck, BarChart3 } from "lucide-react"
import { ApplyPanel } from "@/components/jobs/apply-panel"
import { ReadinessPanel } from "@/components/jobs/readiness-panel"
import { CompanyMark, JobRow } from "@/components/jobs/job-row"
import { SetCrumb } from "@/components/shell/crumbs"
import { ago, CITIES, companyById, JOBS, LEVELS, SECTORS, WORK_TYPES, type Job } from "@/lib/data"
import { num, sarRange, tx, type Lang } from "@/lib/i18n"

export function JobDetail({ job, lang, base, inPortal = false }: { job: Job; lang: Lang; base: string; inPortal?: boolean }) {
  const c = companyById(job.company)
  const similar = JOBS.filter((j) => j.id !== job.id && (j.company === job.company || j.skills.some((s) => job.skills.includes(s)) || j.level === job.level)).slice(0, 3)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const salary = sarRange(lang, job.salary[0], job.salary[1])
  const applicants = lang === "ar" ? `${num(lang, job.applicants)} متقدماً` : `${job.applicants} applicants`
  const facts = [
    { label: tx(lang, { ar: "المدينة", en: "City" }), text: tx(lang, CITIES[job.city]) },
    { label: tx(lang, { ar: "نوع الدوام", en: "Work type" }), text: tx(lang, WORK_TYPES[job.type]) },
    { label: tx(lang, { ar: "المستوى", en: "Level" }), text: tx(lang, LEVELS[job.level]) },
    { label: tx(lang, { ar: "نُشرت", en: "Posted" }), text: tx(lang, ago(job.days)) },
  ]
  const bullet = <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-stone" />
  return (
    <div className="flex flex-col gap-10 pb-24 lg:pb-0">
      {inPortal && <SetCrumb title={job.title} />}
      <div className="grid gap-8 lg:grid-cols-[1fr_21rem] lg:gap-12">
        <article className="flex min-w-0 max-w-3xl flex-col gap-9">
          <header className="flex flex-col gap-4">
            <Link href={`/companies/${c.id}`} className="group flex w-fit items-center gap-3 rounded-2xl">
              <CompanyMark name={tx(lang, c.name)} />
              <span className="flex flex-col">
                <span className="flex items-center gap-1.5 font-medium group-hover:underline group-hover:underline-offset-4">{tx(lang, c.name)} {c.verified && <BadgeCheck className="size-4" aria-label={tx(lang, { ar: "موثقة", en: "Verified" })} />}</span>
                <span className="text-sm text-muted-foreground">{tx(lang, SECTORS[c.sector])} · {tx(lang, CITIES[c.city])}</span>
              </span>
            </Link>
            <h1 className="text-3xl font-semibold leading-tight text-balance md:text-4xl">{tx(lang, job.title)}</h1>
            <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border bg-card sm:grid-cols-4">
              {facts.map((f, i) => (
                <div key={i} className="flex flex-col gap-0.5 border-border px-4 py-3 max-sm:nth-[n+3]:border-t sm:not-first:border-s max-sm:even:border-s">
                  <dt className="text-xs text-muted-foreground">{f.label}</dt>
                  <dd className="font-medium">{f.text}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-muted px-4 py-3.5">
              <div className="flex flex-col">
                <span className="text-xl font-semibold tabular">{salary}</span>
                <span className="text-sm text-muted-foreground">{tx(lang, { ar: "شهرياً · نطاق معلن من الشركة", en: "a month · range published by the company" })}</span>
              </div>
              <Link href="/market" className="ms-auto flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium underline-offset-4 hover:underline focus-visible:underline">
                <BarChart3 className="size-4" aria-hidden />{tx(lang, { ar: "قارنه برواتب السوق", en: "Compare with the market" })}<Go className="size-4" aria-hidden />
              </Link>
            </div>
          </header>
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "عن الدور", en: "About the role" })}</h2>
            <p className="leading-relaxed text-ink-soft">{tx(lang, job.summary)}</p>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "المهام", en: "What you'll do" })}</h2>
            <ul className="flex flex-col gap-2">{job.duties.map((d, i) => <li key={i} className="flex gap-3 leading-relaxed text-ink-soft">{bullet}{tx(lang, d)}</li>)}</ul>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "المتطلبات", en: "Requirements" })}</h2>
            <ul className="flex flex-col gap-2">{job.requirements.map((d, i) => <li key={i} className="flex gap-3 leading-relaxed text-ink-soft">{bullet}{tx(lang, d)}</li>)}</ul>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "المهارات", en: "Skills" })}</h2>
            <ul className="flex flex-wrap gap-2">{job.skills.map((s) => <li key={s} className="rounded-full border px-3 py-1.5 text-sm" dir="ltr">{s}</li>)}</ul>
          </section>
        </article>
        <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <ApplyPanel
            jobId={job.id}
            summary={
              <div className="flex flex-col gap-1 border-b pb-4">
                <span className="line-clamp-2 font-medium">{tx(lang, job.title)}</span>
                <span className="text-lg font-semibold tabular">{salary}</span>
                <span className="text-sm text-muted-foreground">{tx(lang, ago(job.days))} · <span className="tabular">{applicants}</span></span>
              </div>
            }
          />
          <ReadinessPanel jobId={job.id} />
          <div className="flex flex-col gap-2 rounded-3xl border bg-card p-5">
            <span className="font-semibold">{tx(lang, { ar: "عن الشركة", en: "About the company" })}</span>
            <span className="text-sm text-muted-foreground">{tx(lang, SECTORS[c.sector])} · {tx(lang, c.size)}</span>
            <p className="text-sm leading-relaxed text-muted-foreground">{tx(lang, c.about)}</p>
            <Link href={`/companies/${c.id}`} className="flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">{tx(lang, { ar: "صفحة الشركة ووظائفها", en: "Company page and jobs" })}<Go className="size-4" aria-hidden /></Link>
          </div>
        </aside>
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{tx(lang, { ar: "وظائف مشابهة", en: "Similar jobs" })}</h2>
        <div className="grid gap-3 xl:grid-cols-3">{similar.map((j) => <JobRow key={j.id} job={j} lang={lang} href={`${base}/${j.id}`} />)}</div>
      </section>
    </div>
  )
}

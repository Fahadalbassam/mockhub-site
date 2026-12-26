import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MapPin } from "lucide-react"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CITIES, DEPARTMENTS, UNIVERSITIES, UNIVERSITY_KPIS, type CityId } from "@/lib/data"
import { langOf } from "@/lib/page"
import { num, sar, tx } from "@/lib/i18n"

export function generateStaticParams() {
  return UNIVERSITIES.map((u) => ({ id: u.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id: key } = await params
  const u = UNIVERSITIES.find((x) => x.id === key)
  return { title: u ? u.name.ar : "جامعة" }
}

export default async function UniversityPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const lang = await langOf(params)
  const { id: key } = await params
  const u = UNIVERSITIES.find((x) => x.id === key)
  if (!u) notFound()
  const figures = [
    { label: { ar: "نسبة توظيف الخريجين", en: "Graduate employment" }, value: `${UNIVERSITY_KPIS.employmentRate}%` },
    { label: { ar: "راتب البداية الوسيط", en: "Median starting salary" }, value: sar(lang, UNIVERSITY_KPIS.startingSalary) },
    { label: { ar: "الطلاب", en: "Students" }, value: num(lang, u.students) },
  ]
  const Back = lang === "ar" ? ArrowRight : ArrowLeft
  const departments = DEPARTMENTS.filter((d) => !d.archived).sort((x, y) => y.employed - x.employed)
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-10 md:px-8 md:py-14">
      <header className="flex flex-col gap-6">
        <Link href="/#universities" className="-mb-2 flex min-h-11 w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><Back className="size-4" aria-hidden />{tx(lang, { ar: "الجامعات", en: "Universities" })}</Link>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-center gap-5">
            <span className="flex size-20 shrink-0 items-center justify-center rounded-3xl bg-primary text-xl font-semibold text-primary-foreground">{u.short.en.slice(0, 5)}</span>
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-semibold md:text-4xl">{tx(lang, u.name)}</h1>
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                <span className="flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{tx(lang, CITIES[u.city as CityId])}</span>
                <span className="tabular">{lang === "ar" ? `تأسست ${u.founded}` : `Founded ${u.founded}`}</span>
                <bdi className="tabular" dir="ltr">@{u.domain}</bdi>
              </span>
            </div>
          </div>
          <Button render={<Link href="/signin" />} variant="outline" className="h-11 w-fit shrink-0 rounded-full px-5">{tx(lang, { ar: "من الجامعة؟ ادخل ببريدها", en: "From the university? Sign in with its email" })}</Button>
        </div>
      </header>
      <section className="flex flex-col gap-3">
        <dl className="grid gap-3 sm:grid-cols-3">
          {figures.map((f) => (
            <div key={f.label.en} className="flex flex-col gap-1 rounded-3xl border bg-card p-5">
              <dt className="text-sm text-muted-foreground">{tx(lang, f.label)}</dt>
              <dd className="text-2xl font-semibold tabular">{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted-foreground">{tx(lang, { ar: "المصدر: نشاط التوظيف على المنصة واستبيانات الخريجين · آخر تحديث 6 ديسمبر 2026", en: "Source: hiring on the platform and graduate check-ins · last updated 6 Dec 2026" })}</p>
      </section>
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{tx(lang, { ar: "الأقسام", en: "Departments" })}</h2>
          <p className="text-sm text-muted-foreground">{tx(lang, { ar: "مرتبة بنسبة خريجيها الذين يعملون خلال عام من التخرج.", en: "Ordered by the share of graduates in work within a year of graduating." })}</p>
        </div>
        <ul className="flex flex-col divide-y rounded-3xl border bg-card">
          {departments.map((d) => (
            <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 px-5 py-4 md:grid-cols-[minmax(0,1fr)_12rem_4rem]">
              <span className="flex min-w-0 flex-col"><span className="font-medium">{tx(lang, d.name)}</span><span className="truncate text-sm text-muted-foreground">{tx(lang, d.college)}</span></span>
              <span aria-hidden className="col-span-2 row-start-2 h-1.5 overflow-hidden rounded-full bg-muted md:col-span-1 md:row-start-auto"><span className="block h-full rounded-full bg-foreground" style={{ width: `${d.employed}%` }} /></span>
              <span className="text-end text-sm font-medium tabular">{d.employed}%<span className="sr-only">{tx(lang, { ar: " يعملون", en: " employed" })}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

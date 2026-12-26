import type { Metadata } from "next"
import { Briefcase, GraduationCap, MapPin } from "lucide-react"
import { UserAvatar } from "@/components/shell/user-avatar"
import { ShareLink } from "@/components/jobs-public/share-link"
import { SeerahMark } from "@/components/brand/logos"
import { CITIES, PEOPLE, TEAMS, universityById } from "@/lib/data"
import { SEERAH_HOLDERS } from "@/lib/data/seerah"
import { siteUrl } from "@/lib/sites"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import Link from "next/link"
import { OwnPortfolio } from "@/components/jobs-public/own-portfolio"

/** People who joined in this browser have a page too (see OwnPortfolio). */
export const dynamicParams = true

export function generateStaticParams() {
  return PEOPLE.map((p) => ({ username: p.username }))
}

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username: key } = await params
  const p = PEOPLE.find((x) => x.username === key)
  return { title: p ? p.name.ar : "ملف مهني" }
}

export default async function PortfolioPage({ params }: { params: Promise<{ lang: string; username: string }> }) {
  const lang = await langOf(params)
  const { username: key } = await params
  const p = PEOPLE.find((x) => x.username === key)
  // Not in the seed list: someone who joined in this browser (their own page), or nobody.
  if (!p) return <OwnPortfolio username={key} />
  const uni = p.university ? universityById(p.university) : undefined
  const teams = TEAMS.filter((t) => t.members.includes(p.id))
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-10 md:px-8 md:py-14">
      <header className="flex flex-col gap-5 md:flex-row md:items-center">
        <UserAvatar name={tx(lang, p.name)} className="size-24 [&_[data-slot=avatar-fallback]]:text-2xl" />
        <div className="flex flex-1 flex-col gap-2">
          <h1 className="text-3xl font-semibold">{tx(lang, p.name)}</h1>
          <p className="text-lg text-muted-foreground">{tx(lang, p.headline)}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="size-4" />{tx(lang, CITIES[p.city])}</span>
            {p.years > 0 && <span className="flex items-center gap-1"><Briefcase className="size-4" />{lang === "ar" ? `${p.years} سنوات خبرة` : `${p.years} years' experience`}</span>}
            {uni && <span className="flex items-center gap-1"><GraduationCap className="size-4" />{tx(lang, uni.short)}</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {p.open && <span className="w-fit rounded-full bg-success-soft px-3 py-1 text-sm text-success">{tx(lang, { ar: "متاح لفرص العمل", en: "Open to work" })}</span>}
            {SEERAH_HOLDERS.includes(p.username) && (
              <a href={siteUrl("seerah", "/")} className="flex min-h-8 w-fit items-center gap-1.5 rounded-full border px-3 text-sm text-muted-foreground hover:text-foreground" title={tx(lang, { ar: "يحمل بطاقة سيرة: المس البطاقة لفتح هذا الملف", en: "Carries a Seerah card: tap it to open this profile" })}>
                <SeerahMark className="size-4" />{tx(lang, { ar: "بطاقة سيرة", en: "Seerah card" })}
              </a>
            )}
          </div>
        </div>
        <ShareLink path={`/portfolio/${p.username}`} />
      </header>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{tx(lang, { ar: "المهارات", en: "Skills" })}</h2>
        <ul className="flex flex-wrap gap-2">{p.skills.map((s) => <li key={s} className="rounded-full border px-3 py-1.5 text-sm" dir="ltr">{s}</li>)}</ul>
      </section>
      {uni && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{tx(lang, { ar: "التعليم", en: "Education" })}</h2>
          <div className="rounded-3xl border bg-card p-5"><span className="font-medium">{tx(lang, p.major!)}</span><span className="block text-muted-foreground">{tx(lang, uni.name)}</span></div>
        </section>
      )}
      {teams.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{tx(lang, { ar: "الفرق", en: "Teams" })}</h2>
          <ul className="flex flex-wrap gap-2">{teams.map((t) => <li key={t.id}><Link href={`/teams/${t.id}`} className="flex min-h-11 items-center rounded-full border bg-card px-4 hover:border-stone">{tx(lang, t.name)}</Link></li>)}</ul>
        </section>
      )}
      <p className="text-sm text-muted-foreground">{tx(lang, { ar: "يعرض هذا الملف ما اختار صاحبه أن يكون عاماً فقط.", en: "This profile shows only what its owner chose to make public." })}</p>
    </div>
  )
}

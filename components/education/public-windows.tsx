import { ArrowLeft, ArrowRight } from "lucide-react"
import { ACADEMIC_UPDATES, COMPANY_PROFILE, COMPANY_TYPES, RESEARCH, UPDATE_KINDS } from "@/lib/data/education"
import { ago, INCUBATED } from "@/lib/data"
import { num, tx, type Lang, type Txt } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"

/**
 * «نوافذ التميز» for visitors (Jobs home → للجامعات): the same three columns as the university
 * portal's, rendered on the server, each linking to the public pages on the incubator.
 */
export function PublicWindows({ lang }: { lang: Lang }) {
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const research = RESEARCH.slice(0, 3)
  const updates = ACADEMIC_UPDATES.slice(0, 3)
  const companies = INCUBATED.filter((c) => c.state === "registered").slice(0, 3)
  const col = "flex w-[85%] shrink-0 snap-start flex-col gap-3 rounded-3xl border bg-card p-5 md:w-auto"
  const head = (title: Txt, href?: string) => (
    <span className="flex items-center justify-between gap-2">
      <span className="font-semibold">{tx(lang, title)}</span>
      {href && <a href={href} className="flex min-h-10 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">{tx(lang, { ar: "عرض الكل", en: "View all" })} <Go className="size-3.5" aria-hidden /></a>}
    </span>
  )
  return (
    <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
      <div className={col}>
        {head({ ar: "أحدث حملات الأطروحات والابتكارات", en: "Latest thesis and innovation campaigns" }, siteUrl("incubator", "/research"))}
        <ul className="flex flex-col divide-y">
          {research.map((r) => (
            <li key={r.id}>
              <a href={siteUrl("incubator", `/research/${r.id}`)} className="flex flex-col gap-1 py-2.5 [&:hover>span:first-child]:underline">
                <span className="line-clamp-2 text-sm font-medium">{tx(lang, r.title)}</span>
                <span className="text-xs text-muted-foreground tabular">TRL {r.trl} · {tx(lang, { ar: `${num(lang, r.views)} مشاهدة`, en: `${num(lang, r.views)} views` })}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className={col}>
        {head({ ar: "التحديثات الأكاديمية والبرامج", en: "Academic updates and programmes" })}
        <ul className="flex flex-col divide-y">
          {updates.map((u) => (
            <li key={u.id} className="flex flex-col gap-0.5 py-2.5">
              <span className="text-sm font-medium">{tx(lang, u.title)}</span>
              <span className="text-xs text-muted-foreground">{tx(lang, UPDATE_KINDS[u.kind])} · {tx(lang, ago(u.days))}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={col}>
        {head({ ar: "الشركات المحتضنة", en: "Incubated companies" }, siteUrl("incubator", "/portfolio"))}
        <ul className="flex flex-col divide-y">
          {companies.map((c) => {
            const p = COMPANY_PROFILE[c.id]
            return (
              <li key={c.id} className="flex flex-col gap-0.5 py-2.5">
                <span className="text-sm font-medium">{tx(lang, c.name)}{p && <span className="font-normal text-muted-foreground"> · {tx(lang, COMPANY_TYPES[p.type])}</span>}</span>
                <span className="text-xs text-muted-foreground tabular">{tx(lang, { ar: `${c.jobs} وظيفة`, en: `${c.jobs} jobs` })} · {tx(lang, c.funding)}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

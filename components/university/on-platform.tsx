"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Info } from "lucide-react"
import { Section } from "@/components/page-header"
import { useLang, useT } from "@/components/providers/lang"
import { useThesisCampaigns } from "@/components/university/campus-store"
import { GRADUATE_VALUE, PORTALS_SUMMARY, VALUE_TIERS } from "@/lib/data/education"
import { MIN_GROUP, marketValue, type MvAnswers } from "@/lib/data"
import { num, sar, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

function useGo() {
  const lang = useLang()
  return lang === "ar" ? ArrowLeft : ArrowRight
}

/** «جامعتك على موك هب»: the three portals together, in one row (a swipe on phones). */
export function YourUniversityOnMockHub() {
  const tr = useT()
  const lang = useLang()
  const Go = useGo()
  const live = useThesisCampaigns().filter((c) => c.state === "approved").length
  const s = PORTALS_SUMMARY
  const cards: { title: Txt; href: string; link: Txt; figures: { v: string; l: Txt }[] }[] = [
    { title: { ar: "تسويق هوية الجامعة", en: "Marketing the university's identity" }, href: "/university/campaigns", link: { ar: "الحملات", en: "Campaigns" }, figures: [{ v: num(lang, Math.max(live, 1)), l: { ar: "حملات نشطة", en: "live campaigns" } }, { v: num(lang, s.marketing.views), l: { ar: "مشاهدة", en: "views" } }, { v: num(lang, s.marketing.requests), l: { ar: "طلب شراكة", en: "partnership requests" } }] },
    { title: { ar: "حاضنة المنشآت", en: "Company incubator" }, href: "/university/incubator", link: { ar: "الشركات", en: "Companies" }, figures: [{ v: num(lang, s.incubator.companies), l: { ar: "شركات", en: "companies" } }, { v: num(lang, s.incubator.jobs), l: { ar: "وظيفة", en: "jobs" } }, { v: tr(s.incubator.funding), l: { ar: "ر.س تمويل", en: "SAR raised" } }] },
    { title: { ar: "التدريب التعاوني", en: "Co-op training" }, href: "/university/coop", link: { ar: "الدخول لبوابة التدريب", en: "Go to the training portal" }, figures: [{ v: num(lang, s.coop.trainees), l: { ar: "متدرباً", en: "trainees" } }, { v: num(lang, s.coop.organisations), l: { ar: "جهات تدريب", en: "organisations" } }, { v: num(lang, s.coop.logs), l: { ar: "سجلات تنتظر", en: "logs waiting" } }] },
  ]
  return (
    <Section title={tr({ ar: "جامعتك على موك هب", en: "Your university on MockHub" })}>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
        {cards.map((c) => (
          <li key={c.href} className="w-[80%] shrink-0 snap-start md:w-auto">
            <Link href={c.href} className="group flex h-full flex-col gap-4 rounded-3xl border bg-card p-5 transition-colors hover:border-stone">
              <span className="flex items-center justify-between gap-2 font-semibold">{tr(c.title)} <Go className="size-4 text-muted-foreground" aria-hidden /></span>
              <dl className="grid grid-cols-3 gap-2">
                {c.figures.map((f) => (
                  <div key={f.l.en} className="flex flex-col">
                    <dd className="text-xl font-semibold tabular">{f.v}</dd>
                    <dt className="text-xs text-muted-foreground">{tr(f.l)}</dt>
                  </div>
                ))}
              </dl>
              <span className="text-sm font-medium underline-offset-4 group-hover:underline">{tr(c.link)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/** Linked graduates on this browser (students and graduates who chose to link their value). */
function useLocalLinked(uni: string) {
  const [extra, setExtra] = React.useState<number[]>([])
  React.useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem("mockhub:accounts") ?? "{}") as Record<string, { role: string; university?: string; answers?: Record<string, unknown> }>
      const mids = Object.values(all)
        .filter((a) => a.university === uni && a.answers?.mv && ((a.answers.linkValue as boolean | undefined) ?? a.role === "student"))
        .map((a) => marketValue((a.answers!.mv as { answers: Partial<MvAnswers> }).answers).mid)
      setExtra(mids)
    } catch {}
  }, [uni])
  return extra
}

/** «القيمة السوقية لخريجيك»: linked graduates only, against the market for the same majors. */
export function GraduatesValue({ university }: { university: string }) {
  const tr = useT()
  const lang = useLang()
  const extra = useLocalLinked(university)
  const g = GRADUATE_VALUE
  const linked = g.linked + extra.length
  const average = Math.round((g.average * g.linked + extra.reduce((n, x) => n + x, 0)) / linked / 100) * 100
  const diff = Math.round(((average - g.market) / g.market) * 100)
  const big = g.tiers.indexOf(Math.max(...g.tiers))
  return (
    <section id="graduates-value" className="flex scroll-mt-24 flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{tr({ ar: "القيمة السوقية لخريجيك", en: "Your graduates' market value" })}</h2>
        <span className="text-sm text-muted-foreground">{tr({ ar: `من ${num(lang, linked)} خريجاً ربطوا قيمتهم`, en: `From ${num(lang, linked)} linked graduates` })}</span>
      </div>
      {linked < MIN_GROUP ? (
        <p className="rounded-3xl border border-dashed p-6 text-muted-foreground">{tr({ ar: `تظهر حين يربط ${MIN_GROUP} خريجين قيمتهم على الأقل.`, en: `Shows once at least ${MIN_GROUP} graduates link their value.` })}</p>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-5 rounded-3xl border bg-card p-5 md:p-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1"><span className="text-sm text-muted-foreground">{tr({ ar: "متوسط خريجيك", en: "Your graduates' average" })}</span><span className="text-2xl font-semibold tabular md:text-3xl">{sar(lang, average)}</span></div>
              <div className="flex flex-col gap-1"><span className="text-sm text-muted-foreground">{tr({ ar: "متوسط السوق لنفس التخصصات", en: "Market average, same majors" })}</span><span className="text-2xl font-semibold tabular text-ink-soft md:text-3xl">{sar(lang, g.market)}</span></div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">{tr({ ar: "توزيعهم على الشرائح الخمس", en: "Spread across the five tiers" })}</span>
              <div className="flex h-3 overflow-hidden rounded-full" aria-hidden>
                {g.tiers.map((p, i) => <span key={i} style={{ width: `${p}%` }} className={cn(i === big ? "bg-foreground" : i % 2 ? "bg-stone/70" : "bg-sand")} />)}
              </div>
              <dl className="grid grid-cols-5 gap-1 text-center">
                {VALUE_TIERS.map((t, i) => (
                  <div key={t.id} className="flex flex-col">
                    <dd className={cn("text-sm font-semibold tabular", i === big && "text-foreground")}>{g.tiers[i]}%</dd>
                    <dt className="text-[0.7rem] leading-tight text-muted-foreground sm:text-xs">{tr(t.label)}</dt>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">{tr({ ar: "أبرز الأدوار المستقطبة", en: "Top roles hiring them" })}</span>
              <ul className="flex flex-col divide-y">
                {g.roles.map((r) => (
                  <li key={r.role.en} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <span>{tr(r.role)}</span>
                    <span className="tabular text-muted-foreground">{tr({ ar: `${r.hiring}% توظيف · ${num(lang, r.salary)} ر.س`, en: `${r.hiring}% hired · SAR ${num(lang, r.salary)}` })}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <aside className="flex flex-col gap-3 rounded-3xl bg-paper-muted p-6 xl:self-start">
            <span className="flex items-center gap-2 font-semibold"><Info className="size-4" /> {tr({ ar: "ماذا يعني هذا؟", en: "What this means" })}</span>
            <p className="leading-relaxed text-ink-soft">
              {tr({
                ar: `خريجوك ${diff >= 0 ? "أعلى" : "أقل"} من متوسط السوق بـ ${Math.abs(diff)}%. أكبر شريحة في «${VALUE_TIERS[big].label.ar}»؛ رفع نسبة الشهادات المهنية ينقل جزءاً منهم إلى «${VALUE_TIERS[Math.min(4, big + 1)].label.ar}».`,
                en: `Your graduates are ${Math.abs(diff)}% ${diff >= 0 ? "above" : "below"} the market average. The largest group is in "${VALUE_TIERS[big].label.en}"; more professional certificates would move some of them to "${VALUE_TIERS[Math.min(4, big + 1)].label.en}".`,
              })}
            </p>
            <p className="text-xs text-muted-foreground">{tr({ ar: `من خريجين اختاروا ربط قيمتهم فقط، دون أسمائهم. لا تظهر أي مجموعة أقل من ${MIN_GROUP} أشخاص.`, en: `Only from graduates who chose to link their value, never with their names. No group under ${MIN_GROUP} people is shown.` })}</p>
          </aside>
        </div>
      )}
    </section>
  )
}
